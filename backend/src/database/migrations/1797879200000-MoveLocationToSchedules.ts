import { MigrationInterface, QueryRunner } from "typeorm";

export class MoveLocationToSchedules1797879200000 implements MigrationInterface {
    name = 'MoveLocationToSchedules1797879200000';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "monitoring_schedules" ADD "laboratory_id" uuid`);
        await queryRunner.query(`ALTER TABLE "monitoring_schedules" ADD "custom_location" character varying(120)`);

        await queryRunner.query(`
            UPDATE "monitoring_schedules" ms
            SET "laboratory_id" = m."laboratory_id",
                "custom_location" = m."custom_location"
            FROM "monitorings" m
            WHERE ms."monitoring_id" = m."id"
        `);

        await queryRunner.query(`ALTER TABLE "monitoring_schedules" ADD CONSTRAINT "FK_monitoring_schedules_laboratory" FOREIGN KEY ("laboratory_id") REFERENCES "laboratories"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "monitorings" DROP CONSTRAINT IF EXISTS "FK_c88f714f6017280733eba9f0bf5"`);
        await queryRunner.query(`ALTER TABLE "monitorings" DROP COLUMN "laboratory_id"`);
        await queryRunner.query(`ALTER TABLE "monitorings" DROP COLUMN "custom_location"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "monitorings" ADD "laboratory_id" uuid`);
        await queryRunner.query(`ALTER TABLE "monitorings" ADD "custom_location" character varying(120)`);

        await queryRunner.query(`
            UPDATE "monitorings" m
            SET "laboratory_id" = s."laboratory_id",
                "custom_location" = s."custom_location"
            FROM (
                SELECT DISTINCT ON ("monitoring_id") "monitoring_id", "laboratory_id", "custom_location"
                FROM "monitoring_schedules"
                ORDER BY "monitoring_id", "id"
            ) s
            WHERE m."id" = s."monitoring_id"
        `);

        await queryRunner.query(`ALTER TABLE "monitorings" ADD CONSTRAINT "FK_c88f714f6017280733eba9f0bf5" FOREIGN KEY ("laboratory_id") REFERENCES "laboratories"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "monitoring_schedules" DROP CONSTRAINT IF EXISTS "FK_monitoring_schedules_laboratory"`);
        await queryRunner.query(`ALTER TABLE "monitoring_schedules" DROP COLUMN "custom_location"`);
        await queryRunner.query(`ALTER TABLE "monitoring_schedules" DROP COLUMN "laboratory_id"`);
    }
}
