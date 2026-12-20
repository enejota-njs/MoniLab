import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateLaboratories1797774174030 implements MigrationInterface {
    name = 'CreateLaboratories1797774174030'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "laboratories" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying(120) NOT NULL, "location" character varying(120) NOT NULL, "university" character varying(120) NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_095d956b8c0841845525483188c" PRIMARY KEY ("id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "laboratories"`);
    }

}
