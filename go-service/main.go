package main

import (
	"strings"

	"github.com/gin-gonic/gin"
)

type GraphQLRequest struct {
	Query string `json:"query"`
}

type GraphQLResponse struct {
	Data map[string]interface{} `json:"data"`
}

func main() {
	// Start gRPC server in a goroutine
	go startGRPCServer()

	r := gin.Default()

	// CORS middleware
	r.Use(func(c *gin.Context) {
		c.Writer.Header().Set("Access-Control-Allow-Origin", "*")
		c.Writer.Header().Set("Access-Control-Allow-Credentials", "true")
		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type, Content-Length, Accept-Encoding, X-CSRF-Token, Authorization, accept, origin, Cache-Control, X-Requested-With")
		c.Writer.Header().Set("Access-Control-Allow-Methods", "POST, OPTIONS, GET, PUT")

		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}

		c.Next()
	})

	r.POST("/graphql", func(c *gin.Context) {
		var req GraphQLRequest
		if err := c.BindJSON(&req); err != nil {
			c.JSON(400, gin.H{"error": err.Error()})
			return
		}

		// Simple query parsing
		if strings.Contains(req.Query, "hello") {
			response := GraphQLResponse{
				Data: map[string]interface{}{
					"hello": "Hello from Go GraphQL Service!",
				},
			}
			c.JSON(200, response)
			return
		}

		c.JSON(200, gin.H{"data": nil})
	})

	r.GET("/", func(c *gin.Context) {
		c.JSON(200, gin.H{"message": "Go GraphQL Server"})
	})

	println("Go GraphQL Server is running on http://localhost:4000")
	r.Run(":4000")
}
