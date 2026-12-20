import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateMonitors1797780792728 implements MigrationInterface {
    name = 'CreateMonitors1797780792728'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "monitors" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying(120) NOT NULL, "email" character varying(120) NOT NULL, "password_hash" character varying(255) NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_b9402fc3418d868d9aee6fd6a0a" UNIQUE ("email"), CONSTRAINT "PK_193902e2013887310490284cdbe" PRIMARY KEY ("id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "monitors"`);
    }

}
