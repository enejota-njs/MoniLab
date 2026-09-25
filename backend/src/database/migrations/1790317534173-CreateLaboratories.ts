import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateLaboratories1790317534173 implements MigrationInterface {
    name = 'CreateLaboratories1790317534173'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "laboratories" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "location" character varying NOT NULL, CONSTRAINT "PK_095d956b8c0841845525483188c" PRIMARY KEY ("id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "laboratories"`);
    }

}
