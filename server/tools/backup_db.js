const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3')
const fs = require('fs')
const path = require('path')

const dbPath = path.join(__dirname, '..', 'curated.db')
if (!fs.existsSync(dbPath)) {
  console.error('Database file not found at', dbPath)
  process.exit(1)
}

const bucket = process.env.BACKUP_S3_BUCKET
const region = process.env.AWS_REGION || 'us-east-1'
const keyPrefix = process.env.BACKUP_S3_PREFIX || 'backups'

if (!bucket) {
  console.error('Please set BACKUP_S3_BUCKET and AWS credentials in env')
  process.exit(1)
}

async function upload() {
  const client = new S3Client({ region })
  const ts = new Date().toISOString().replace(/[:.]/g, '-')
  const key = `${keyPrefix}/curated-${ts}.db`
  const body = fs.createReadStream(dbPath)
  const cmd = new PutObjectCommand({ Bucket: bucket, Key: key, Body: body })
  try {
    await client.send(cmd)
    console.log('Backup uploaded to s3://%s/%s', bucket, key)
  } catch (err) {
    console.error('Upload failed', err)
    process.exit(2)
  }
}

upload()
