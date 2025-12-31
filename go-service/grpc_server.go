package main

import (
	"context"
	"log"
	"net"

	pb "go-service/proto"

	"google.golang.org/grpc"
)

type helloServer struct {
	pb.UnimplementedHelloServiceServer
}

func (s *helloServer) SayHello(ctx context.Context, req *pb.HelloRequest) (*pb.HelloResponse, error) {
	return &pb.HelloResponse{
		Message: "Hello from Go gRPC Service! (Request: " + req.Name + ")",
	}, nil
}

func startGRPCServer() {
	lis, err := net.Listen("tcp", ":4001")
	if err != nil {
		log.Fatalf("failed to listen: %v", err)
	}

	s := grpc.NewServer()
	pb.RegisterHelloServiceServer(s, &helloServer{})

	log.Println("Go gRPC Server is running on port 4001")
	if err := s.Serve(lis); err != nil {
		log.Fatalf("failed to serve: %v", err)
	}
}
