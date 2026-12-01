# Taskflow ERD

```mermaid
erDiagram
  User ||--o{ Account : "has"
  User ||--o{ Session : "has"
  User ||--o{ Membership : "joins"
  Workspace ||--o{ Membership : "has"
  Workspace ||--o{ Board : "contains"
  Board ||--o{ List : "contains"
  List ||--o{ Card : "contains"

  User {
    string id PK
    string name
    string email UK
    datetime emailVerified
    string image
    string passwordHash
    datetime createdAt
    datetime updatedAt
  }

  Account {
    string id PK
    string userId FK
    string type
    string provider
    string providerAccountId
    string refresh_token
    string access_token
    int expires_at
    string token_type
    string scope
    string id_token
    string session_state
  }

  Session {
    string id PK
    string sessionToken UK
    string userId FK
    datetime expires
  }

  VerificationToken {
    string identifier
    string token UK
    datetime expires
  }

  Workspace {
    string id PK
    string name
    string slug UK
    datetime createdAt
  }

  Membership {
    string id PK
    string userId FK
    string workspaceId FK
    Role role
    datetime createdAt
  }

  Board {
    string id PK
    string workspaceId FK
    string name
    datetime createdAt
    datetime updatedAt
  }

  List {
    string id PK
    string boardId FK
    string title
    string position
    datetime createdAt
    datetime updatedAt
  }

  Card {
    string id PK
    string listId FK
    string title
    string description
    string position
    datetime createdAt
    datetime updatedAt
  }
```

`Role` is `OWNER | ADMIN | MEMBER`. Deleting a workspace cascades to memberships and boards; boards cascade to lists; lists cascade to cards.
