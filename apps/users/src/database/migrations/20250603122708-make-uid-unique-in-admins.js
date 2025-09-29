'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addConstraint('admins', {
      fields: ['uid'],
      type: 'unique',
      name: 'unique_uid_constraint', // custom name for the constraint
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeConstraint('admins', 'unique_uid_constraint');
  },
};
