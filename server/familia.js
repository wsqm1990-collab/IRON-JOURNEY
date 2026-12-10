// The family's phones: Swordbell Pro for free, with a larger monthly limit than subscribers.
//
// Each entry is the SHA-256 of a phone's code (in the app: Settings > Swordbell Pro > This phone's code),
// never the code itself, because this file is public. To get the hash of a code:
//   node -e "console.log(require('crypto').createHash('sha256').update(process.argv[1].toLowerCase()).digest('hex'))" CODE
// papel: 'dono' (the owner: also sees the update channel and the server's spending) or 'familia'.
// Codes can also go in the FAMILIA repository secret instead (see .github/workflows/servidor.yml).
export default [
];
