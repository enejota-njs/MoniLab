import { MigrationInterface, QueryRunner } from "typeorm";

export class SplitMonitoringSchedules1797796817780 implements MigrationInterface {
    name = 'SplitMonitoringSchedules1797796817780'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "monitoring_schedules" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "day_of_week" character varying(15) NOT NULL, "start_time" character varying(5) NOT NULL, "end_time" character varying(5) NOT NULL, "monitoring_id" uuid NOT NULL, CONSTRAINT "PK_73f90019d48548102f3797c0084" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "monitorings" DROP COLUMN "day_of_week"`);
        await queryRunner.query(`ALTER TABLE "monitorings" DROP COLUMN "start_time"`);
        await queryRunner.query(`ALTER TABLE "monitorings" DROP COLUMN "end_time"`);
        await queryRunner.query(`ALTER TABLE "monitoring_schedules" ADD CONSTRAINT "FK_2601c314e831de6b8a555207fb2" FOREIGN KEY ("monitoring_id") REFERENCES "monitorings"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "monitoring_schedules" DROP CONSTRAINT "FK_2601c314e831de6b8a555207fb2"`);
        await queryRunner.query(`ALTER TABLE "monitorings" ADD "end_time" character varying(5) NOT NULL`);
        await queryRunner.query(`ALTER TABLE "monitorings" ADD "start_time" character varying(5) NOT NULL`);
        await queryRunner.query(`ALTER TABLE "monitorings" ADD "day_of_week" character varying(15) NOT NULL`);
        await queryRunner.query(`DROP TABLE "monitoring_schedules"`);
    }

}
