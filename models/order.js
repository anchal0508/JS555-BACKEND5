'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Order extends Model {
    static associate(models) {
      Order.belongsTo(models.User, {
        foreignKey: 'userId',
        as: 'user',
      });
    }
  }

  Order.init(
    {
      orderId: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true, 
      },
      paymentId: {
        type: DataTypes.STRING,
        allowNull: true, 
      },
      signature: {
        type: DataTypes.STRING,
        allowNull: true, 
      },
      amount: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      planId: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      status: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'PENDING', 
      },
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: 'Order',
    }
  );

  return Order;
};
