package main

import (
	"context"
	"errors"
	"go.mongodb.org/mongo-driver/v2/bson"
	"go.mongodb.org/mongo-driver/v2/mongo"
	"go.mongodb.org/mongo-driver/v2/mongo/options"
	"log"
	"os"
	"time"
)

type Job struct {
	ID   bson.ObjectID `bson:"_id"`
	Type string        `bson:"type"`
	Text string        `bson:"text"`
}

func main() {
	uri := os.Getenv("MONGO_URL")
	if uri == "" {
		uri = "mongodb://localhost:27017"
	}
	client, err := mongo.Connect(options.Client().ApplyURI(uri).SetTimeout(5 * time.Second))
	if err != nil {
		log.Fatal(err)
	}
	jobs := client.Database("queue").Collection("jobs")
	name, _ := os.Hostname()
	ctx := context.Background()
	oldest := options.FindOneAndUpdate().SetSort(bson.D{{Key: "created", Value: 1}}).SetReturnDocument(options.After)
	for {
		// Take a new job, or one that a dead worker left behind.
		filter := bson.M{"$or": []bson.M{
			{"status": "queued"},
			{"status": "running", "updated": bson.M{"$lt": time.Now().Add(-30 * time.Second)}},
		}}
		take := bson.M{"$set": bson.M{"status": "running", "worker": name, "updated": time.Now()}}
		var job Job
		if err := jobs.FindOneAndUpdate(ctx, filter, take, oldest).Decode(&job); err != nil {
			if !errors.Is(err, mongo.ErrNoDocuments) {
				log.Println(err)
			}
			time.Sleep(time.Second)
			continue
		}
		time.Sleep(3 * time.Second) // pretend the work is slow
		status := "done"
		result, err := process(job.Type, job.Text)
		if err != nil {
			status, result = "failed", err.Error()
		}
		done := bson.M{"$set": bson.M{"status": status, "result": result, "updated": time.Now()}}
		if _, err := jobs.UpdateByID(ctx, job.ID, done); err != nil {
			log.Println(err)
		}
	}
}
