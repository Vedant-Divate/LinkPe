const { ethers } = require("hardhat");

async function main() {
  let usdcAddress = process.env.USDC_ADDRESS;
  const network = await ethers.provider.getNetwork();

  if (usdcAddress) {
    if (!ethers.isAddress(usdcAddress)) {
      throw new Error("USDC_ADDRESS must be a valid contract address");
    }

    usdcAddress = ethers.getAddress(usdcAddress);
    const usdcCode = await ethers.provider.getCode(usdcAddress);
    if (usdcCode === "0x") {
      throw new Error(`No contract found at USDC_ADDRESS ${usdcAddress}`);
    }
    console.log("Using existing USDC contract:", usdcAddress);
  } else {
    if (network.chainId !== 31337n) {
      throw new Error("USDC_ADDRESS is required when deploying outside the local Hardhat network");
    }

    console.log("Deploying Mock USDC for local development...");
    const MockToken = await ethers.getContractFactory("MockERC20");
    const mockUsdc = await MockToken.deploy("Mock USDC", "USDC", 18);
    await mockUsdc.waitForDeployment();
    usdcAddress = await mockUsdc.getAddress();
    console.log("Mock USDC deployed to:", usdcAddress);
  }

  console.log("Deploying LinkPeEscrow...");
  const Escrow = await ethers.getContractFactory("LinkPeEscrow");
  const escrow = await Escrow.deploy(usdcAddress);
  await escrow.waitForDeployment();

  console.log("=========================================");
  console.log("LinkPeEscrow deployed to:", await escrow.getAddress());
  console.log("=========================================");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });