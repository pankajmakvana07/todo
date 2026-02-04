const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/db");
const User = require("./User");

const Item = sequelize.define(
  "Item",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      trim: true,
    },
    type: {
      type: DataTypes.ENUM("folder", "file"),
      allowNull: false,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: User,
        key: "id",
      },
      onDelete: "CASCADE",
    },
    parentId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: null,
      references: {
        model: "Items",
        key: "id",
      },
      onDelete: "CASCADE",
    },
    extension: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: null,
    },
  },
  {
    timestamps: true,
    indexes: [
      {
        fields: ["userId", "parentId"],
      },
      {
        fields: ["userId", "type"],
      },
    ],
  }
);

// Define associations
Item.belongsTo(User, { foreignKey: "userId", as: "user" });
Item.belongsTo(Item, { foreignKey: "parentId", as: "parent", allowNull: true });
Item.hasMany(Item, { foreignKey: "parentId", as: "children" });

module.exports = Item;
