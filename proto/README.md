# Shared Proto Files

This directory contains the shared Protocol Buffer (protobuf) definitions for the microservices architecture.

## Files

- `auth.proto` - Authentication service definitions
- `users.proto` - Users service definitions

## Usage

All microservices (auth, users-service, api-gateway) reference these shared proto files to ensure consistency in the gRPC communication contracts.

## Why Shared Proto Files?

1. **Single Source of Truth**: One definition for each service contract
2. **Consistency**: Ensures all services use the same message formats
3. **Maintainability**: Changes to the contract only need to be made in one place
4. **Version Control**: Easier to track changes to service contracts

## Directory Structure

```
proto/
├── auth.proto          # Auth service contract
├── users.proto         # Users service contract
└── README.md          # This file
```

## Service References

- **Auth Service**: `join(process.cwd(), 'proto/auth.proto')`
- **Users Service**: `join(process.cwd(), 'proto/users.proto')`
- **API Gateway**: References both proto files for client connections
