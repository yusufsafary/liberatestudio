// LIBERATE Daily Canvas · single source for contract addresses and timing.
// After a deploy, fill canvasContract, canvasFromBlock and paintTopic here,
// bump a version query on pages, and push. No page edits needed.
window.LIBERATE_CONFIG = {
  chainId: 56,
  rpcs: [
    "https://bsc.publicnode.com",
    "https://bsc-dataseed.binance.org",
    "https://bsc-dataseed1.ninicoin.io"
  ],
  libToken: "0x7a9F7855C038cC167f53f755B3682e0266a5dC49",
  lbrtWorks: "0x183C388967054B60542573e540B49E7d7E921101",
  agentId: "0x60B9262456dE011F7d15a54CdD8c48bAaa8B022F",
  treasury: "0x832c3b4F0DF70d442223ce5aD7f361359329bf21",
  canvasContract: "0x6AFfdd89e3DCa2c9C66c8a78bD1556870CD87994",
  canvasFromBlock: 136592593,
  paintTopic: "0xb6e6f91e72a5c05e05e1afa7b9992ae087a6ed72fa3e95a6c1d60ee210862d5f",
  canvas1: {
    id: 1,
    theme: "Harbour at Dawn",
    sealUtc: "2026-11-30T13:00:00Z",
    claimOpenUtc: "2026-11-30T13:00:00Z",
    palette: ["#080503", "#130F0D", "#201B19", "#322B2E", "#443541", "#4A414F",
              "#56444C", "#654A49", "#6E534E", "#775C53", "#8C5F49", "#996B4D",
              "#A77852", "#BE814A", "#D2934A", "#F0BC5B"]
  },
  daily: { sealUtc: "05:00", claimOpenUtc: "06:00", claimWindowHours: 24 },
  rules: { freePixels: 25, packPixels: 25, packPriceBnb: "0.0002", claimFeeBnb: "0.0003", libPerPixel: 50 }
};
