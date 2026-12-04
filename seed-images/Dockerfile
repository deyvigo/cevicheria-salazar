FROM amazon/aws-cli:2.22.0
COPY products /seed/products
COPY hero /seed/hero
# Same sync as the development compose; no --delete because the bucket also holds images uploaded from /admin
ENTRYPOINT ["sh", "-c", "aws --endpoint-url \"$STORAGE_ENDPOINT\" s3 sync /seed \"s3://${STORAGE_BUCKET:-platos}/seed-images/\" --content-type image/webp --size-only --no-progress"]
