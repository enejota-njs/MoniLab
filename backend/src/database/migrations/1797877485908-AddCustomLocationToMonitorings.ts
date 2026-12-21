import { MigrationInterface, QueryRunner } from "typeorm";

export class AddCustomLocationToMonitorings1797877485908 implements MigrationInterface {
    name = 'AddCustomLocationToMonitorings1797877485908'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "monitorings" ADD "custom_location" character varying(120)`);
        await queryRunner.query(`ALTER TABLE "monitorings" DROP CONSTRAINT "FK_c88f714f6017280733eba9f0bf5"`);
        await queryRunner.query(`ALTER TABLE "monitorings" ALTER COLUMN "laboratory_id" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "monitorings" ADD CONSTRAINT "FK_c88f714f6017280733eba9f0bf5" FOREIGN KEY ("laboratory_id") REFERENCES "laboratories"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "monitorings" DROP CONSTRAINT "FK_c88f714f6017280733eba9f0bf5"`);
        await queryRunner.query(`ALTER TABLE "monitorings" ALTER COLUMN "laboratory_id" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "monitorings" ADD CONSTRAINT "FK_c88f714f6017280733eba9f0bf5" FOREIGN KEY ("laboratory_id") REFERENCES "laboratories"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "monitorings" DROP COLUMN "custom_location"`);
    }

}
