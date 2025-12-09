import { ethers, expect, networkHelpers } from "./setup";

describe("Demo", function () {
  async function deploy() {
    const [owner, other_addr] = await ethers.getSigners();

    const demo = await ethers.deployContract("Demo");
    await demo.waitForDeployment();

    return { owner, other_addr, demo };
  }

  async function sendMoney(demo: any, sender: any) {
    const amount = 100n; // wei
    const tx = await sender.sendTransaction({
      to: await demo.getAddress(),
      value: amount,
    });
    await tx.wait();
    return { tx, amount };
  }

  it("should allow to send money", async function () {
    const { other_addr, demo } = await networkHelpers.loadFixture(deploy);
    const { tx, amount } = await sendMoney(demo, other_addr);

    await expect(tx).to.changeEtherBalance(ethers, other_addr, -amount);
    await expect(tx).to.changeEtherBalance(ethers, demo, amount);

    const timestamp = (await ethers.provider.getBlock(tx.blockNumber)).timestamp;

    await expect(tx)
      .to.emit(demo, "Paid")
      .withArgs(other_addr.address, amount, timestamp);
  });

  it("should allow owner to withdraw funds", async function () {
    const { owner, other_addr, demo } = await networkHelpers.loadFixture(deploy);

    const { amount } = await sendMoney(demo, other_addr);

    const withdrawTx = await demo.connect(owner).withdraw(owner.address);

    await expect(withdrawTx).to.changeEtherBalances(
      ethers,
      [demo, owner],
      [-amount, amount],
    );
  });

  it("should not allow other to withdraw funds", async function () {
    const { owner, other_addr, demo } = await networkHelpers.loadFixture(deploy);
    const { amount } = await sendMoney(demo, other_addr);

    await expect (
        demo.connect(other_addr).withdraw(other_addr.address)
    ).to.be.revertedWith("Not owner");
  });

});
