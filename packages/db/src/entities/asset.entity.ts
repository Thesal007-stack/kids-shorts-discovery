import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import type { AssetLicenseSnapshot, RightsStatus } from '@kid-shorts/shared';

@Entity('assets')
export class Asset {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'text' })
  provider!: string;

  @Column({ name: 'provider_asset_id', type: 'text' })
  providerAssetId!: string;

  @Column({ name: 'source_url', type: 'text' })
  sourceUrl!: string;

  @Column({ name: 'download_url', type: 'text', nullable: true })
  downloadUrl!: string | null;

  @Column({ type: 'text', nullable: true })
  creator!: string | null;

  @Column({ name: 'license_type', type: 'text' })
  licenseType!: string;

  @Column({ name: 'proof_url', type: 'text', nullable: true })
  proofUrl!: string | null;

  @Column({ name: 'license_snapshot', type: 'jsonb', nullable: true })
  licenseSnapshot!: AssetLicenseSnapshot | null;

  @Column({
    name: 'rights_status',
    type: 'enum',
    enum: ['unknown', 'cleared', 'blocked', 'needs_review'],
    enumName: 'rights_status',
    default: 'unknown',
  })
  rightsStatus!: RightsStatus;

  @Column({ name: 'rights_notes', type: 'text', nullable: true })
  rightsNotes!: string | null;

  @Column({ name: 'recheck_at', type: 'timestamptz', nullable: true })
  recheckAt!: Date | null;

  @Column({ name: 'storage_key', type: 'text', nullable: true })
  storageKey!: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
