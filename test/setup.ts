// test/setup.ts
import { expect } from "chai";
import { network } from "hardhat";

// Получаем подключённые helpers один раз на уровне модуля
const { ethers, networkHelpers } = await network.connect();

export { expect, ethers, networkHelpers };
