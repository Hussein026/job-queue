FROM golang:1.27-alpine AS build
WORKDIR /app
COPY go.* ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -o app .

FROM alpine:3
COPY --from=build /app/app /app
CMD ["/app"]
