import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateMonitorings1797787898436 implements MigrationInterface {
    name = 'CreateMonitorings1797787898436'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "monitorings" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "subject" character varying(120) NOT NULL, "day_of_week" character varying(15) NOT NULL, "start_time" character varying(5) NOT NULL, "end_time" character varying(5) NOT NULL, "monitor_id" uuid NOT NULL, "laboratory_id" uuid NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_0dca7cc163092c07930becfac88" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "monitorings" ADD CONSTRAINT "FK_9c8b8baa75fdb34c1b407679bb1" FOREIGN KEY ("monitor_id") REFERENCES "monitors"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "monitorings" ADD CONSTRAINT "FK_c88f714f6017280733eba9f0bf5" FOREIGN KEY ("laboratory_id") REFERENCES "laboratories"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "monitorings" DROP CONSTRAINT "FK_c88f714f6017280733eba9f0bf5"`);
        await queryRunner.query(`ALTER TABLE "monitorings" DROP CONSTRAINT "FK_9c8b8baa75fdb34c1b407679bb1"`);
        await queryRunner.query(`DROP TABLE "monitorings"`);
    }

}
