import type { MigrationInterface, QueryRunner } from 'typeorm';

export class TopicsDiscoveryRunsAssets1735056000000 implements MigrationInterface {
  name = 'TopicsDiscoveryRunsAssets1735056000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "rights_status" AS ENUM ('unknown', 'cleared', 'blocked', 'needs_review')`,
    );
    await queryRunner.query(
      `CREATE TYPE "job_status" AS ENUM ('queued', 'active', 'completed', 'failed')`,
    );
    await queryRunner.query(`
      CREATE TABLE "discovery_runs" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "parameters" jsonb NOT NULL,
        "status" "job_status" NOT NULL DEFAULT 'queued',
        "topics_created" integer NOT NULL DEFAULT 0,
        "error_message" text,
        "started_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "completed_at" TIMESTAMPTZ,
        CONSTRAINT "PK_discovery_runs" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "topics" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "region" char(2) NOT NULL,
        "language" text NOT NULL,
        "category" text,
        "title" text,
        "source_url" text NOT NULL,
        "source_platform" text,
        "external_id" text,
        "score" numeric(12,4),
        "metrics" jsonb,
        "discovered_at" TIMESTAMPTZ NOT NULL,
        "ignored_at" TIMESTAMPTZ,
        CONSTRAINT "PK_topics" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      CREATE UNIQUE INDEX "UQ_topics_source_url_active"
      ON "topics" ("source_url")
      WHERE "ignored_at" IS NULL
    `);
    await queryRunner.query(
      `CREATE INDEX "IDX_topics_region_lang_discovered" ON "topics" ("region", "language", "discovered_at" DESC)`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_topics_score" ON "topics" ("score" DESC NULLS LAST)`,
    );
    await queryRunner.query(`
      CREATE TABLE "assets" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "provider" text NOT NULL,
        "provider_asset_id" text NOT NULL,
        "source_url" text NOT NULL,
        "download_url" text,
        "creator" text,
        "license_type" text NOT NULL,
        "proof_url" text,
        "license_snapshot" jsonb,
        "rights_status" "rights_status" NOT NULL DEFAULT 'unknown',
        "rights_notes" text,
        "recheck_at" TIMESTAMPTZ,
        "storage_key" text,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "PK_assets" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_assets_provider_asset" UNIQUE ("provider", "provider_asset_id")
      )
    `);
    await queryRunner.query(
      `CREATE INDEX "IDX_assets_rights_status" ON "assets" ("rights_status")`,
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "IDX_assets_rights_status"`);
    await queryRunner.query(`DROP TABLE "assets"`);
    await queryRunner.query(`DROP INDEX "IDX_topics_score"`);
    await queryRunner.query(`DROP INDEX "IDX_topics_region_lang_discovered"`);
    await queryRunner.query(`DROP INDEX "UQ_topics_source_url_active"`);
    await queryRunner.query(`DROP TABLE "topics"`);
    await queryRunner.query(`DROP TABLE "discovery_runs"`);
    await queryRunner.query(`DROP TYPE "job_status"`);
    await queryRunner.query(`DROP TYPE "rights_status"`);
  }
}
