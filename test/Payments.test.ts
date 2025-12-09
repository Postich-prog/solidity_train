// test/Payments.ts
import { ethers, expect, networkHelpers } from "./setup";

describe("Payments", function () {
  async function deploy() {
    const [user1, user2] = await ethers.getSigners();

    const payments = await ethers.deployContract("Payments");
    await payments.waitForDeployment();

    return { user1, user2, payments };
  }

  it("should be deployed", async function () {
    const { user1, user2, payments } = await networkHelpers.loadFixture(deploy);

    //console.log(await payments.getAddress());
    //console.log(user1.address, user2.address);
    expect(await payments.getAddress()).to.be.properAddress;
  });

  it("should have 0 ethers by default", async function () {
    const { payments } = await networkHelpers.loadFixture(deploy);
    //const balance = await payments.currentBalance();
    const balance = await ethers.provider.getBalance(payments.target);

    expect(balance).to.equal(0);
  });

  it("should be possible to send funds", async function () {
    const { user1, user2, payments } = await networkHelpers.loadFixture(deploy);
    
    const sum = 100; //wei
    const msg = "hello from hardhat";

    //console.log(await ethers.provider.getBalance(user1.address));
    const tx = await payments.connect(user2).pay(msg, { value: sum });
    //console.log(await ethers.provider.getBalance(user1.address));
    const receipt = await tx.wait(1);
    const currentBlock = await ethers.provider.getBlock(
        await ethers.provider.getBlockNumber()
    );

    expect(tx).to.changeEtherBalance(ethers, user2, -sum);

    const newPayment = await payments.getPayment(user2.address, 0);

    expect(newPayment.message).to.equal(msg);
    expect(newPayment.amount).to.equal(sum);
    expect(newPayment.from).to.equal(user2.address);
    expect(newPayment.timestamp).to.equal(receipt.blockNumber ? currentBlock.timestamp : 0);
  });

});
