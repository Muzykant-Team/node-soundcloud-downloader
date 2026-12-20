const fs = require('node:fs')
const path = require('node:path')

const typedocEntry = require.resolve('typedoc')
const typedocDir = path.dirname(typedocEntry)
const typedocUtilsPath = path.join(typedocDir, 'node-utils.js')
const minimatchPath = require.resolve('minimatch', { paths: [typedocDir] })
const { Minimatch } = require(minimatchPath)

if (typeof Minimatch.prototype.matchOne === 'function') process.exit(0)

const source = fs.readFileSync(typedocUtilsPath, 'utf8')
const legacyCall = `return mini.set.some((row) => mini.matchOne(
        childPath,
        row,
        /* partial */
        true
      ));`
const intermediateCall = 'return mini.match(childPath, true);'
const compatibleCall = `return mini.match(childPath.join('/'), true);`

if (source.includes(compatibleCall)) process.exit(0)
if (source.includes(legacyCall)) {
  fs.writeFileSync(typedocUtilsPath, source.replace(legacyCall, compatibleCall))
} else if (source.includes(intermediateCall)) {
  fs.writeFileSync(typedocUtilsPath, source.replace(intermediateCall, compatibleCall))
} else {
  throw new Error('Unsupported TypeDoc minimatch integration; update the compatibility fix.')
}
