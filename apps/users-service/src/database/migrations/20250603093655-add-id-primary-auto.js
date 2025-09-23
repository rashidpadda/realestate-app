'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.query(`
      ALTER TABLE "admins"
      ALTER COLUMN "id" SET NOT NULL,
      ALTER COLUMN "id" SET DEFAULT nextval('admins_id_seq'::regclass);
    `);

    // If not already the primary key, add it
    await queryInterface.sequelize.query(`
      ALTER TABLE "admins"
      ADD PRIMARY KEY ("id");
    `);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.sequelize.query(`
      ALTER TABLE "admins"
      DROP CONSTRAINT IF EXISTS "admins_pkey";
    `);

    await queryInterface.sequelize.query(`
      ALTER TABLE "admins"
      ALTER COLUMN "id" DROP DEFAULT;
    `);
  },
};
