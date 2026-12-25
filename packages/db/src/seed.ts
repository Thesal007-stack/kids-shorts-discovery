import bcrypt from 'bcrypt';
import { UserRole } from '@kid-shorts/shared';
import { AppDataSource } from './data-source';
import { DEV_SEED_PASSWORD } from './dev-users';
import { User } from './entities/user.entity';

const DEV_USERS: Array<{ email: string; role: UserRole }> = [
  { email: 'admin@kid-shorts.local', role: UserRole.Admin },
  { email: 'editor@kid-shorts.local', role: UserRole.Editor },
  { email: 'reviewer@kid-shorts.local', role: UserRole.Reviewer },
];

async function main(): Promise<void> {
  await AppDataSource.initialize();
  const userRepo = AppDataSource.getRepository(User);
  const passwordHash = await bcrypt.hash(DEV_SEED_PASSWORD, 12);

  for (const { email, role } of DEV_USERS) {
    const existing = await userRepo.findOne({ where: { email } });
    if (existing) {
      console.log(`User already exists: ${email}`);
      continue;
    }
    await userRepo.save(
      userRepo.create({
        email,
        role,
        passwordHash,
      }),
    );
    console.log(`Created user: ${email} (${role})`);
  }

  await AppDataSource.destroy();
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
