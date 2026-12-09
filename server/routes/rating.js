import { createRequire } from 'module'

const require = createRequire(import.meta.url)
const handler = require('../../api/rating.js')

export default (req, res) => handler(req, res)
