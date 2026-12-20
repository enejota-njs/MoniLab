import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdateLaboratoriesAddTypeAndNullableLocation1797779624417 implements MigrationInterface {
    name = 'UpdateLaboratoriesAddTypeAndNullableLocation1797779624417'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "laboratories" ADD "type" character varying(20) NOT NULL DEFAULT 'CLASSROOM'`);
        await queryRunner.query(`ALTER TABLE "laboratories" ALTER COLUMN "location" DROP NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "laboratories" ALTER COLUMN "location" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "laboratories" DROP COLUMN "type"`);
    }

}
