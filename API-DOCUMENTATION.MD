# API Documentation

## Table of contents

1. [Overview and conventions](#overview-and-conventions)
2. [Endpoints grouped by Prisma model](#endpoints-grouped-by-prisma-model)
3. [Request DTO contracts](#request-dto-contracts)
4. [Errors](#errors)
5. [Data flow](#data-flow)
6. [Authentication and authorization](#authentication-and-authorization)
7. [TODO: verify](#todo-verify)

## Overview and conventions

- Base URL: `http://localhost:3000` by default; `PORT` changes the port. There is no global API prefix.
- Swagger UI: `/api/docs`; the document is served by Nest Swagger.
- JSON routes use `Content-Type: application/json`; media upload and replacement use `multipart/form-data`.
- Pagination DTO defaults to `page=1`, `limit=10`; valid page is at least 1 and limit is 1–100. Paginated response shape is `{ "data": [], "meta": { "total": 0, "page": 1, "limit": 10, "totalPages": 0 } }`.
- Unless listed as Public, the global AuthGuard requires `Authorization: Bearer <Supabase access token>`, a valid Supabase user, a matching Prisma User, and `status=ACTIVE`. Role restrictions are then applied.
- Every route below includes method, complete path, brief action, security, params, query type, body DTO, success status, cURL template, and source file. DTO field types and validation rules are listed below; body examples use realistic shape hints where a DTO is known. Endpoints with inline or `any` bodies are marked for verification. Examples using `<DTO JSON>` point to the field contract section; methods typed `any` are explicitly marked for verification.

## Endpoints grouped by Prisma model

Each endpoint appears once under the Prisma model it primarily reads or writes. Related routes such as authentication and avatar management are grouped under `User`; flashcard examples, likes, and favorites have their own model sections. The role columns show route-guard access; service-level ownership checks may narrow access.

### AcceptedBlankAnswer

| Method | Full path | Description | Required access | Path params | Query DTO | Request body | Success | Guest | USER | STUDENT | COACH | ADMIN | cURL example | Source |
|---|---|---|---|---|---|---|---:|:---:|:---:|:---:|:---:|:---:|---|---|
| GET | `/accepted-blank-answers/get-all/:blankId` | List accepted answers Returns paginated accepted answers for a question blank. | Bearer; ADMIN, COACH | `blankId` | `PaginationDto` | `none` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/accepted-blank-answers/get-all/:blankId' -H 'Authorization: Bearer <access-token>'` | [src/accepted-blank-answer/accepted-blank-answer.controller.ts](../src/accepted-blank-answer/accepted-blank-answer.controller.ts) |
| POST | `/accepted-blank-answers/create` | Add accepted answer Adds a valid response for a question blank. | Bearer; ADMIN, COACH | `none` | `none` | `any` | 201 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X POST 'http://localhost:3000/accepted-blank-answers/create' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<any JSON>'` | [src/accepted-blank-answer/accepted-blank-answer.controller.ts](../src/accepted-blank-answer/accepted-blank-answer.controller.ts) |
| PATCH | `/accepted-blank-answers/update/:id` | Update accepted answer Updates accepted answer text. | Bearer; ADMIN, COACH | `id` | `none` | `any` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X PATCH 'http://localhost:3000/accepted-blank-answers/update/:id' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<any JSON>'` | [src/accepted-blank-answer/accepted-blank-answer.controller.ts](../src/accepted-blank-answer/accepted-blank-answer.controller.ts) |
| DELETE | `/accepted-blank-answers/delete/:id` | Delete accepted answer Removes a valid response for a blank. | Bearer; ADMIN, COACH | `id` | `none` | `none` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X DELETE 'http://localhost:3000/accepted-blank-answers/delete/:id' -H 'Authorization: Bearer <access-token>'` | [src/accepted-blank-answer/accepted-blank-answer.controller.ts](../src/accepted-blank-answer/accepted-blank-answer.controller.ts) |

### Announcement

| Method | Full path | Description | Required access | Path params | Query DTO | Request body | Success | Guest | USER | STUDENT | COACH | ADMIN | cURL example | Source |
|---|---|---|---|---|---|---|---:|:---:|:---:|:---:|:---:|:---:|---|---|
| GET | `/announcements/get-all-published` | List published announcements Returns announcements that have started and have not expired, with pagination. | Public | `none` | `PaginationDto` | `none` | 200 | ✅ | ✅ | ✅ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/announcements/get-all-published'` | [src/announcement/announcement.controller.ts](../src/announcement/announcement.controller.ts) |
| GET | `/announcements/get-published/:id` | Get a published announcement Returns an announcement only while it is within its publication window. | Public | `id` | `none` | `none` | 200 | ✅ | ✅ | ✅ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/announcements/get-published/:id' -H 'Authorization: Bearer <access-token>'` | [src/announcement/announcement.controller.ts](../src/announcement/announcement.controller.ts) |
| GET | `/announcements/admin-get-all` | List all announcements Returns announcements in every publication state for admins. | Bearer; ADMIN | `none` | `PaginationDto` | `none` | 200 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X GET 'http://localhost:3000/announcements/admin-get-all' -H 'Authorization: Bearer <access-token>'` | [src/announcement/announcement.controller.ts](../src/announcement/announcement.controller.ts) |
| GET | `/announcements/admin-get-one/:id` | Get an announcement Returns an announcement, including unpublished announcements. | Bearer; ADMIN | `id` | `none` | `none` | 200 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X GET 'http://localhost:3000/announcements/admin-get-one/:id' -H 'Authorization: Bearer <access-token>'` | [src/announcement/announcement.controller.ts](../src/announcement/announcement.controller.ts) |
| POST | `/announcements/create-announcement` | Create announcement Creates an announcement owned by the authenticated admin. | Bearer; ADMIN | `none` | `none` | `AnnouncementDto` | 201 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X POST 'http://localhost:3000/announcements/create-announcement' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<AnnouncementDto JSON>'` | [src/announcement/announcement.controller.ts](../src/announcement/announcement.controller.ts) |
| PATCH | `/announcements/update-announcement/:id` | Update announcement Updates announcement content or publication dates. | Bearer; ADMIN | `id` | `none` | `Partial<AnnouncementDto>` | 200 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X PATCH 'http://localhost:3000/announcements/update-announcement/:id' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<Partial<AnnouncementDto> JSON>'` | [src/announcement/announcement.controller.ts](../src/announcement/announcement.controller.ts) |
| DELETE | `/announcements/delete-announcement/:id` | Delete announcement Deletes an announcement. | Bearer; ADMIN | `id` | `none` | `none` | 200 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X DELETE 'http://localhost:3000/announcements/delete-announcement/:id' -H 'Authorization: Bearer <access-token>'` | [src/announcement/announcement.controller.ts](../src/announcement/announcement.controller.ts) |

### Article

| Method | Full path | Description | Required access | Path params | Query DTO | Request body | Success | Guest | USER | STUDENT | COACH | ADMIN | cURL example | Source |
|---|---|---|---|---|---|---|---:|:---:|:---:|:---:|:---:|:---:|---|---|
| GET | `/articles/get-all` | List published articles Returns published learning articles with pagination. | Public | `none` | `PaginationDto` | `none` | 200 | ✅ | ✅ | ✅ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/articles/get-all' -H 'Authorization: Bearer <access-token>'` | [src/article/article.controller.ts](../src/article/article.controller.ts) |
| GET | `/articles/admin-get-all` | List all articles Returns articles in all statuses for administrators. | Public | `none` | `PaginationDto` | `none` | 200 | ✅ | ✅ | ✅ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/articles/admin-get-all'` | [src/article/article.controller.ts](../src/article/article.controller.ts) |
| GET | `/articles/get-article/:id` | Get a published article Returns a published article with category and cover image. | Public | `id` | `none` | `none` | 200 | ✅ | ✅ | ✅ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/articles/get-article/:id' -H 'Authorization: Bearer <access-token>'` | [src/article/article.controller.ts](../src/article/article.controller.ts) |
| POST | `/articles/create` | Create article Creates an article, defaulting to draft. | Bearer; ADMIN | `none` | `none` | `ArticleDto` | 201 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X POST 'http://localhost:3000/articles/create' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<ArticleDto JSON>'` | [src/article/article.controller.ts](../src/article/article.controller.ts) |
| PATCH | `/articles/update/:id` | Update article Updates article content or status. | Bearer; ADMIN | `id` | `none` | `Partial<ArticleDto>` | 200 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X PATCH 'http://localhost:3000/articles/update/:id' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<Partial<ArticleDto> JSON>'` | [src/article/article.controller.ts](../src/article/article.controller.ts) |
| DELETE | `/articles/delete/:id` | Delete article Deletes an article. | Bearer; ADMIN | `id` | `none` | `none` | 200 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X DELETE 'http://localhost:3000/articles/delete/:id' -H 'Authorization: Bearer <access-token>'` | [src/article/article.controller.ts](../src/article/article.controller.ts) |

### Assignment

| Method | Full path | Description | Required access | Path params | Query DTO | Request body | Success | Guest | USER | STUDENT | COACH | ADMIN | cURL example | Source |
|---|---|---|---|---|---|---|---:|:---:|:---:|:---:|:---:|:---:|---|---|
| POST | `/assignments/create-assignment` | Create an assignment Creates an assignment owned by the authenticated coach. | Bearer; ADMIN, COACH | `none` | `none` | `CreateAssignmentDto` | 201 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X POST 'http://localhost:3000/assignments/create-assignment' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<CreateAssignmentDto JSON>'` | [src/assignment/assignment.controller.ts](../src/assignment/assignment.controller.ts) |
| GET | `/assignments/get-all-assignments` | List assignments Returns paginated assignments. | Bearer; ADMIN, COACH | `none` | `PaginationDto` | `none` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/assignments/get-all-assignments' -H 'Authorization: Bearer <access-token>'` | [src/assignment/assignment.controller.ts](../src/assignment/assignment.controller.ts) |
| GET | `/assignments/get-assignment/:id` | Get an assignment Returns assignment details, targets, groups, and submissions. | Bearer; ADMIN, COACH | `id` | `none` | `none` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/assignments/get-assignment/:id' -H 'Authorization: Bearer <access-token>'` | [src/assignment/assignment.controller.ts](../src/assignment/assignment.controller.ts) |
| PATCH | `/assignments/update-assignment/:id` | Update an assignment Updates assignment details. | Bearer; ADMIN, COACH | `id` | `none` | `Partial<CreateAssignmentDto>` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X PATCH 'http://localhost:3000/assignments/update-assignment/:id' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<Partial<CreateAssignmentDto> JSON>'` | [src/assignment/assignment.controller.ts](../src/assignment/assignment.controller.ts) |
| DELETE | `/assignments/delete-assignment/:id` | Delete an assignment Deletes an assignment and its target/group links. | Bearer; ADMIN, COACH | `id` | `none` | `none` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X DELETE 'http://localhost:3000/assignments/delete-assignment/:id' -H 'Authorization: Bearer <access-token>'` | [src/assignment/assignment.controller.ts](../src/assignment/assignment.controller.ts) |

### AssignmentGroup

| Method | Full path | Description | Required access | Path params | Query DTO | Request body | Success | Guest | USER | STUDENT | COACH | ADMIN | cURL example | Source |
|---|---|---|---|---|---|---|---:|:---:|:---:|:---:|:---:|:---:|---|---|
| GET | `/assignment-groups/get-assignment-groups/:assignmentId` | List assignment groups Returns paginated class groups linked to an assignment. | Bearer; ADMIN, COACH | `assignmentId` | `PaginationDto` | `none` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/assignment-groups/get-assignment-groups/:assignmentId' -H 'Authorization: Bearer <access-token>'` | [src/assignment-group/assignment-group.controller.ts](../src/assignment-group/assignment-group.controller.ts) |
| POST | `/assignment-groups/link-group` | Link a group Links a class group to an assignment. | Bearer; ADMIN, COACH | `none` | `none` | `none` | 201 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X POST 'http://localhost:3000/assignment-groups/link-group' -H 'Authorization: Bearer <access-token>'` | [src/assignment-group/assignment-group.controller.ts](../src/assignment-group/assignment-group.controller.ts) |
| DELETE | `/assignment-groups/unlink-group/:assignmentId/:groupId` | Unlink a group Removes a class group from an assignment. | Bearer; ADMIN, COACH | `assignmentId, groupId` | `none` | `none` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X DELETE 'http://localhost:3000/assignment-groups/unlink-group/:assignmentId/:groupId' -H 'Authorization: Bearer <access-token>'` | [src/assignment-group/assignment-group.controller.ts](../src/assignment-group/assignment-group.controller.ts) |

### AssignmentSubmission

| Method | Full path | Description | Required access | Path params | Query DTO | Request body | Success | Guest | USER | STUDENT | COACH | ADMIN | cURL example | Source |
|---|---|---|---|---|---|---|---:|:---:|:---:|:---:|:---:|:---:|---|---|
| GET | `/assignment-submissions/get-all-submissions` | List submissions Students see their own submissions; coaches and admins can review submissions. | Bearer; ADMIN, COACH, STUDENT | `none` | `PaginationDto` | `none` | 200 | ❌ | ❌ | ✅ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/assignment-submissions/get-all-submissions' -H 'Authorization: Bearer <access-token>'` | [src/assignment-submission/assignment-submission.controller.ts](../src/assignment-submission/assignment-submission.controller.ts) |
| POST | `/assignment-submissions/submit-assignment` | Submit an assignment Creates or updates the authenticated student’s submission. | Bearer; STUDENT | `none` | `none` | `CreateAssignmentSubmissionDto` | 201 | ❌ | ❌ | ✅ | ❌ | ❌ | `curl -X POST 'http://localhost:3000/assignment-submissions/submit-assignment' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<CreateAssignmentSubmissionDto JSON>'` | [src/assignment-submission/assignment-submission.controller.ts](../src/assignment-submission/assignment-submission.controller.ts) |
| PATCH | `/assignment-submissions/update-submission/:id` | Update a submission Updates submission content or status. Students may update only their own submission. | Bearer; ADMIN, COACH, STUDENT | `id` | `none` | `UpdateAssignmentSubmissionDto` | 200 | ❌ | ❌ | ✅ | ✅ | ✅ | `curl -X PATCH 'http://localhost:3000/assignment-submissions/update-submission/:id' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<UpdateAssignmentSubmissionDto JSON>'` | [src/assignment-submission/assignment-submission.controller.ts](../src/assignment-submission/assignment-submission.controller.ts) |

### AssignmentTarget

| Method | Full path | Description | Required access | Path params | Query DTO | Request body | Success | Guest | USER | STUDENT | COACH | ADMIN | cURL example | Source |
|---|---|---|---|---|---|---|---:|:---:|:---:|:---:|:---:|:---:|---|---|
| GET | `/assignment-targets/get-assignment-targets/:assignmentId` | List assignment targets Returns paginated students assigned to an assignment. | Bearer; ADMIN, COACH | `assignmentId` | `PaginationDto` | `none` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/assignment-targets/get-assignment-targets/:assignmentId' -H 'Authorization: Bearer <access-token>'` | [src/assignment-target/assignment-target.controller.ts](../src/assignment-target/assignment-target.controller.ts) |
| POST | `/assignment-targets/assign-student` | Assign a student Assigns a student profile to an assignment. | Bearer; ADMIN, COACH | `none` | `none` | `none` | 201 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X POST 'http://localhost:3000/assignment-targets/assign-student' -H 'Authorization: Bearer <access-token>'` | [src/assignment-target/assignment-target.controller.ts](../src/assignment-target/assignment-target.controller.ts) |
| DELETE | `/assignment-targets/remove-student/:assignmentId/:studentId` | Remove assignment target Removes a student assignment target. | Bearer; ADMIN, COACH | `assignmentId, studentId` | `none` | `none` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X DELETE 'http://localhost:3000/assignment-targets/remove-student/:assignmentId/:studentId' -H 'Authorization: Bearer <access-token>'` | [src/assignment-target/assignment-target.controller.ts](../src/assignment-target/assignment-target.controller.ts) |

### AuditLog

| Method | Full path | Description | Required access | Path params | Query DTO | Request body | Success | Guest | USER | STUDENT | COACH | ADMIN | cURL example | Source |
|---|---|---|---|---|---|---|---:|:---:|:---:|:---:|:---:|:---:|---|---|
| GET | `/audit-logs/get-all` | List audit logs Returns a paginated audit history. Admin only. Optional filters can narrow results by user or entity. | Bearer; ADMIN | `none` | `PaginationDto` | `none` | 200 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X GET 'http://localhost:3000/audit-logs/get-all' -H 'Authorization: Bearer <access-token>'` | [src/audit-log/audit-log.controller.ts](../src/audit-log/audit-log.controller.ts) |
| GET | `/audit-logs/get-one/:id` | Get an audit log Returns one audit entry, including its user when available. Admin only. | Bearer; ADMIN | `id` | `none` | `none` | 200 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X GET 'http://localhost:3000/audit-logs/get-one/:id' -H 'Authorization: Bearer <access-token>'` | [src/audit-log/audit-log.controller.ts](../src/audit-log/audit-log.controller.ts) |

### ClassGroup

| Method | Full path | Description | Required access | Path params | Query DTO | Request body | Success | Guest | USER | STUDENT | COACH | ADMIN | cURL example | Source |
|---|---|---|---|---|---|---|---:|:---:|:---:|:---:|:---:|:---:|---|---|
| POST | `/class-groups/create-class-group` | Create a class group Creates a group for the authenticated coach. Admins may specify a coach profile. | Bearer; ADMIN, COACH | `none` | `none` | `GroupDto` | 201 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X POST 'http://localhost:3000/class-groups/create-class-group' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<GroupDto JSON>'` | [src/class-group/class-group.controller.ts](../src/class-group/class-group.controller.ts) |
| GET | `/class-groups/get-all-class-groups` | List class groups Returns paginated groups, coaches, and student memberships. | Bearer; ADMIN, COACH | `none` | `PaginationDto` | `none` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/class-groups/get-all-class-groups' -H 'Authorization: Bearer <access-token>'` | [src/class-group/class-group.controller.ts](../src/class-group/class-group.controller.ts) |
| GET | `/class-groups/get-class-group/:id` | Get a class group Returns group details and memberships. | Bearer; ADMIN, COACH | `id` | `none` | `none` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/class-groups/get-class-group/:id' -H 'Authorization: Bearer <access-token>'` | [src/class-group/class-group.controller.ts](../src/class-group/class-group.controller.ts) |
| PATCH | `/class-groups/update-class-group/:id` | Update a class group Updates group name or description. | Bearer; ADMIN, COACH | `id` | `none` | `Partial<GroupDto>` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X PATCH 'http://localhost:3000/class-groups/update-class-group/:id' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<Partial<GroupDto> JSON>'` | [src/class-group/class-group.controller.ts](../src/class-group/class-group.controller.ts) |
| DELETE | `/class-groups/delete-class-group/:id` | Delete a class group Deletes a group and its group assignment links. | Bearer; ADMIN, COACH | `id` | `none` | `none` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X DELETE 'http://localhost:3000/class-groups/delete-class-group/:id' -H 'Authorization: Bearer <access-token>'` | [src/class-group/class-group.controller.ts](../src/class-group/class-group.controller.ts) |

### CoachProfile

| Method | Full path | Description | Required access | Path params | Query DTO | Request body | Success | Guest | USER | STUDENT | COACH | ADMIN | cURL example | Source |
|---|---|---|---|---|---|---|---:|:---:|:---:|:---:|:---:|:---:|---|---|
| POST | `/coaches/create-coach` | Create a coach profile Creates a coach profile for an existing application user. | Bearer; ADMIN, COACH | `none` | `none` | `CreateCoachDto` | 201 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X POST 'http://localhost:3000/coaches/create-coach' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<CreateCoachDto JSON>'` | [src/coach/coach.controller.ts](../src/coach/coach.controller.ts) |
| GET | `/coaches/get-all-coaches` | List coaches Returns a paginated list of coach profiles. | Bearer; ADMIN, COACH | `none` | `PaginationDto` | `none` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/coaches/get-all-coaches' -H 'Authorization: Bearer <access-token>'` | [src/coach/coach.controller.ts](../src/coach/coach.controller.ts) |
| GET | `/coaches/get-coach/:id` | Get a coach Returns one coach profile by its profile ID. | Bearer; ADMIN, COACH | `id` | `none` | `none` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/coaches/get-coach/:id' -H 'Authorization: Bearer <access-token>'` | [src/coach/coach.controller.ts](../src/coach/coach.controller.ts) |
| PATCH | `/coaches/update-coach/:id` | Update a coach Updates fields on an existing coach profile. | Bearer; ADMIN, COACH | `id` | `none` | `UpdateCoachDto` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X PATCH 'http://localhost:3000/coaches/update-coach/:id' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<UpdateCoachDto JSON>'` | [src/coach/coach.controller.ts](../src/coach/coach.controller.ts) |
| DELETE | `/coaches/delete-coach/:id` | Delete a coach Deletes a coach profile by its profile ID. | Bearer; ADMIN, COACH | `id` | `none` | `none` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X DELETE 'http://localhost:3000/coaches/delete-coach/:id' -H 'Authorization: Bearer <access-token>'` | [src/coach/coach.controller.ts](../src/coach/coach.controller.ts) |

### ContentApproval

| Method | Full path | Description | Required access | Path params | Query DTO | Request body | Success | Guest | USER | STUDENT | COACH | ADMIN | cURL example | Source |
|---|---|---|---|---|---|---|---:|:---:|:---:|:---:|:---:|:---:|---|---|
| GET | `/content-approvals/get-all-content-approvals` | List content approvals Returns a paginated review history. Approval records are visible to admins. | Bearer; ADMIN | `none` | `PaginationDto` | `none` | 200 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X GET 'http://localhost:3000/content-approvals/get-all-content-approvals' -H 'Authorization: Bearer <access-token>'` | [src/content-approval/content-approval.controller.ts](../src/content-approval/content-approval.controller.ts) |
| GET | `/content-approvals/get-content-approval/:id` | Get a content approval Returns one approval decision and its reviewer and media content. | Bearer; ADMIN | `id` | `none` | `none` | 200 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X GET 'http://localhost:3000/content-approvals/get-content-approval/:id' -H 'Authorization: Bearer <access-token>'` | [src/content-approval/content-approval.controller.ts](../src/content-approval/content-approval.controller.ts) |
| POST | `/content-approvals/review-content` | Review media content Records an admin approval decision and updates the media content status. Each review is retained in the approval history. | Bearer; ADMIN | `none` | `none` | `CreateContentApprovalDto` | 201 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X POST 'http://localhost:3000/content-approvals/review-content' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<CreateContentApprovalDto JSON>'` | [src/content-approval/content-approval.controller.ts](../src/content-approval/content-approval.controller.ts) |

### ContentCategory

| Method | Full path | Description | Required access | Path params | Query DTO | Request body | Success | Guest | USER | STUDENT | COACH | ADMIN | cURL example | Source |
|---|---|---|---|---|---|---|---:|:---:|:---:|:---:|:---:|:---:|---|---|
| GET | `/content-categories/get-all` | List content categories Returns paginated learning content categories. | Public | `none` | `PaginationDto` | `none` | 200 | ✅ | ✅ | ✅ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/content-categories/get-all' -H 'Authorization: Bearer <access-token>'` | [src/content-category/content-category.controller.ts](../src/content-category/content-category.controller.ts) |
| POST | `/content-categories/create` | Create content category Creates a learning content category. Admin only. | Bearer; ADMIN | `none` | `none` | `ContentCategoryDto` | 201 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X POST 'http://localhost:3000/content-categories/create' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<ContentCategoryDto JSON>'` | [src/content-category/content-category.controller.ts](../src/content-category/content-category.controller.ts) |
| PATCH | `/content-categories/update/:id` | Update content category Updates a learning content category. | Bearer; ADMIN | `id` | `none` | `Partial<ContentCategoryDto>` | 200 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X PATCH 'http://localhost:3000/content-categories/update/:id' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<Partial<ContentCategoryDto> JSON>'` | [src/content-category/content-category.controller.ts](../src/content-category/content-category.controller.ts) |
| DELETE | `/content-categories/delete/:id` | Delete content category Deletes a category; related content becomes uncategorized. | Bearer; ADMIN | `id` | `none` | `none` | 200 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X DELETE 'http://localhost:3000/content-categories/delete/:id' -H 'Authorization: Bearer <access-token>'` | [src/content-category/content-category.controller.ts](../src/content-category/content-category.controller.ts) |

### EmailApproval

| Method | Full path | Description | Required access | Path params | Query DTO | Request body | Success | Guest | USER | STUDENT | COACH | ADMIN | cURL example | Source |
|---|---|---|---|---|---|---|---:|:---:|:---:|:---:|:---:|:---:|---|---|
| GET | `/email-approvals/get-all-email-approvals` | List email approvals Returns paginated email approval history. Only admins can review email campaigns. | Bearer; ADMIN | `none` | `PaginationDto` | `none` | 200 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X GET 'http://localhost:3000/email-approvals/get-all-email-approvals' -H 'Authorization: Bearer <access-token>'` | [src/email-approval/email-approval.controller.ts](../src/email-approval/email-approval.controller.ts) |
| GET | `/email-approvals/get-email-approval/:id` | Get an email approval Returns one approval decision with campaign and reviewer information. | Bearer; ADMIN | `id` | `none` | `none` | 200 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X GET 'http://localhost:3000/email-approvals/get-email-approval/:id' -H 'Authorization: Bearer <access-token>'` | [src/email-approval/email-approval.controller.ts](../src/email-approval/email-approval.controller.ts) |
| POST | `/email-approvals/review-email-campaign` | Review an email campaign Records an admin approval decision and updates campaign approval status. This does not send campaign emails. | Bearer; ADMIN | `none` | `none` | `CreateEmailApprovalDto` | 201 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X POST 'http://localhost:3000/email-approvals/review-email-campaign' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<CreateEmailApprovalDto JSON>'` | [src/email-approval/email-approval.controller.ts](../src/email-approval/email-approval.controller.ts) |

### EmailCampaign

| Method | Full path | Description | Required access | Path params | Query DTO | Request body | Success | Guest | USER | STUDENT | COACH | ADMIN | cURL example | Source |
|---|---|---|---|---|---|---|---:|:---:|:---:|:---:|:---:|:---:|---|---|
| POST | `/email-campaigns/create-email-campaign` | Create an email campaign Creates a draft email campaign owned by the authenticated admin. | Bearer; ADMIN | `none` | `none` | `CreateEmailCampaignDto` | 201 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X POST 'http://localhost:3000/email-campaigns/create-email-campaign' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<CreateEmailCampaignDto JSON>'` | [src/email-campaign/email-campaign.controller.ts](../src/email-campaign/email-campaign.controller.ts) |
| GET | `/email-campaigns/get-all-email-campaigns` | List email campaigns Returns campaigns and their recipient and approval records with pagination. | Bearer; ADMIN | `none` | `PaginationDto` | `none` | 200 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X GET 'http://localhost:3000/email-campaigns/get-all-email-campaigns' -H 'Authorization: Bearer <access-token>'` | [src/email-campaign/email-campaign.controller.ts](../src/email-campaign/email-campaign.controller.ts) |
| GET | `/email-campaigns/get-email-campaign/:id` | Get an email campaign Returns one campaign with recipients and approval history. | Bearer; ADMIN | `id` | `none` | `none` | 200 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X GET 'http://localhost:3000/email-campaigns/get-email-campaign/:id' -H 'Authorization: Bearer <access-token>'` | [src/email-campaign/email-campaign.controller.ts](../src/email-campaign/email-campaign.controller.ts) |
| PATCH | `/email-campaigns/update-email-campaign/:id` | Update an email campaign Updates the content of a campaign. | Bearer; ADMIN | `id` | `none` | `UpdateEmailCampaignDto` | 200 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X PATCH 'http://localhost:3000/email-campaigns/update-email-campaign/:id' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<UpdateEmailCampaignDto JSON>'` | [src/email-campaign/email-campaign.controller.ts](../src/email-campaign/email-campaign.controller.ts) |
| DELETE | `/email-campaigns/delete-email-campaign/:id` | Delete an email campaign Deletes a campaign and its associated recipients and approval records. | Bearer; ADMIN | `id` | `none` | `none` | 200 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X DELETE 'http://localhost:3000/email-campaigns/delete-email-campaign/:id' -H 'Authorization: Bearer <access-token>'` | [src/email-campaign/email-campaign.controller.ts](../src/email-campaign/email-campaign.controller.ts) |

### EmailRecipient

| Method | Full path | Description | Required access | Path params | Query DTO | Request body | Success | Guest | USER | STUDENT | COACH | ADMIN | cURL example | Source |
|---|---|---|---|---|---|---|---:|:---:|:---:|:---:|:---:|:---:|---|---|
| POST | `/email-recipients/create-email-recipient` | Add an email recipient Adds an email address to an existing campaign. | Bearer; ADMIN | `none` | `none` | `CreateEmailRecipientDto` | 201 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X POST 'http://localhost:3000/email-recipients/create-email-recipient' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<CreateEmailRecipientDto JSON>'` | [src/email-recipient/email-recipient.controller.ts](../src/email-recipient/email-recipient.controller.ts) |
| GET | `/email-recipients/get-all-email-recipients/:campaignId` | List campaign recipients Returns paginated recipients for a campaign. | Bearer; ADMIN | `campaignId` | `PaginationDto` | `none` | 200 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X GET 'http://localhost:3000/email-recipients/get-all-email-recipients/:campaignId' -H 'Authorization: Bearer <access-token>'` | [src/email-recipient/email-recipient.controller.ts](../src/email-recipient/email-recipient.controller.ts) |
| GET | `/email-recipients/get-email-recipient/:id` | Get an email recipient Returns one campaign recipient and campaign details. | Bearer; ADMIN | `id` | `none` | `none` | 200 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X GET 'http://localhost:3000/email-recipients/get-email-recipient/:id' -H 'Authorization: Bearer <access-token>'` | [src/email-recipient/email-recipient.controller.ts](../src/email-recipient/email-recipient.controller.ts) |
| PATCH | `/email-recipients/update-email-recipient/:id` | Update recipient status Updates delivery status tracking for a campaign recipient. | Bearer; ADMIN | `id` | `none` | `UpdateEmailRecipientDto` | 200 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X PATCH 'http://localhost:3000/email-recipients/update-email-recipient/:id' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<UpdateEmailRecipientDto JSON>'` | [src/email-recipient/email-recipient.controller.ts](../src/email-recipient/email-recipient.controller.ts) |
| DELETE | `/email-recipients/delete-email-recipient/:id` | Remove an email recipient Removes an address from its campaign. | Bearer; ADMIN | `id` | `none` | `none` | 200 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X DELETE 'http://localhost:3000/email-recipients/delete-email-recipient/:id' -H 'Authorization: Bearer <access-token>'` | [src/email-recipient/email-recipient.controller.ts](../src/email-recipient/email-recipient.controller.ts) |

### Exercise

| Method | Full path | Description | Required access | Path params | Query DTO | Request body | Success | Guest | USER | STUDENT | COACH | ADMIN | cURL example | Source |
|---|---|---|---|---|---|---|---:|:---:|:---:|:---:|:---:|:---:|---|---|
| GET | `/exercises/get-all` | List exercises Returns paginated exercises for authenticated training center users. | Bearer; ADMIN, COACH, STUDENT | `none` | `PaginationDto` | `none` | 200 | ❌ | ❌ | ✅ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/exercises/get-all' -H 'Authorization: Bearer <access-token>'` | [src/exercise/exercise.controller.ts](../src/exercise/exercise.controller.ts) |
| GET | `/exercises/get-one/:id` | Get exercise Returns exercise questions and nested options, blanks, and matching pairs. | Bearer; ADMIN, COACH, STUDENT | `id` | `none` | `none` | 200 | ❌ | ❌ | ✅ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/exercises/get-one/:id' -H 'Authorization: Bearer <access-token>'` | [src/exercise/exercise.controller.ts](../src/exercise/exercise.controller.ts) |
| POST | `/exercises/create` | Create exercise Creates an exercise for an admin or coach. | Bearer; ADMIN, COACH | `none` | `none` | `any` | 201 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X POST 'http://localhost:3000/exercises/create' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<any JSON>'` | [src/exercise/exercise.controller.ts](../src/exercise/exercise.controller.ts) |
| PATCH | `/exercises/update/:id` | Update exercise Updates exercise details. | Bearer; ADMIN, COACH | `id` | `none` | `any` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X PATCH 'http://localhost:3000/exercises/update/:id' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<any JSON>'` | [src/exercise/exercise.controller.ts](../src/exercise/exercise.controller.ts) |
| DELETE | `/exercises/delete/:id` | Delete exercise Deletes an exercise and cascading question content. | Bearer; ADMIN, COACH | `id` | `none` | `none` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X DELETE 'http://localhost:3000/exercises/delete/:id' -H 'Authorization: Bearer <access-token>'` | [src/exercise/exercise.controller.ts](../src/exercise/exercise.controller.ts) |
| POST | `/exercises/:id/start` | Start exercise attempt Creates an attempt for the authenticated student. | Bearer; STUDENT | `id` | `none` | `none` | 201 | ❌ | ❌ | ✅ | ❌ | ❌ | `curl -X POST 'http://localhost:3000/exercises/:id/start' -H 'Authorization: Bearer <access-token>'` | [src/exercise/exercise.controller.ts](../src/exercise/exercise.controller.ts) |
| GET | `/exercises/my-attempts` | List my attempts Returns paginated attempts for the authenticated student. | Bearer; STUDENT | `none` | `PaginationDto` | `none` | 200 | ❌ | ❌ | ✅ | ❌ | ❌ | `curl -X GET 'http://localhost:3000/exercises/my-attempts' -H 'Authorization: Bearer <access-token>'` | [src/exercise/exercise.controller.ts](../src/exercise/exercise.controller.ts) |

### ExerciseAnswer

| Method | Full path | Description | Required access | Path params | Query DTO | Request body | Success | Guest | USER | STUDENT | COACH | ADMIN | cURL example | Source |
|---|---|---|---|---|---|---|---:|:---:|:---:|:---:|:---:|:---:|---|---|
| GET | `/exercise-answers/get-all/:attemptId` | List attempt answers Lists paginated answers for an attempt the user can access. | Bearer; ADMIN, COACH, STUDENT | `attemptId` | `PaginationDto` | `none` | 200 | ❌ | ❌ | ✅ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/exercise-answers/get-all/:attemptId' -H 'Authorization: Bearer <access-token>'` | [src/exercise-answer/exercise-answer.controller.ts](../src/exercise-answer/exercise-answer.controller.ts) |
| POST | `/exercise-answers/save-answer` | Save answer Creates or updates the authenticated student’s answer to a question in an attempt. | Bearer; STUDENT | `none` | `none` | `any` | 201 | ❌ | ❌ | ✅ | ❌ | ❌ | `curl -X POST 'http://localhost:3000/exercise-answers/save-answer' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<any JSON>'` | [src/exercise-answer/exercise-answer.controller.ts](../src/exercise-answer/exercise-answer.controller.ts) |
| PATCH | `/exercise-answers/update/:id` | Update answer Updates an answer belonging to the authenticated student. | Bearer; STUDENT | `id` | `none` | `any` | 200 | ❌ | ❌ | ✅ | ❌ | ❌ | `curl -X PATCH 'http://localhost:3000/exercise-answers/update/:id' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<any JSON>'` | [src/exercise-answer/exercise-answer.controller.ts](../src/exercise-answer/exercise-answer.controller.ts) |

### ExerciseAnswerBlank

| Method | Full path | Description | Required access | Path params | Query DTO | Request body | Success | Guest | USER | STUDENT | COACH | ADMIN | cURL example | Source |
|---|---|---|---|---|---|---|---:|:---:|:---:|:---:|:---:|:---:|---|---|
| GET | `/exercise-answer-blanks/get-all/:exerciseAnswerId` | List blank responses Returns paginated blank responses for an answer. | Bearer; ADMIN, COACH, STUDENT | `exerciseAnswerId` | `PaginationDto` | `none` | 200 | ❌ | ❌ | ✅ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/exercise-answer-blanks/get-all/:exerciseAnswerId' -H 'Authorization: Bearer <access-token>'` | [src/exercise-answer-blank/exercise-answer-blank.controller.ts](../src/exercise-answer-blank/exercise-answer-blank.controller.ts) |
| POST | `/exercise-answer-blanks/save` | Save blank response Creates or updates the response for a blank in the authenticated student’s answer. | Bearer; STUDENT | `none` | `none` | `any` | 201 | ❌ | ❌ | ✅ | ❌ | ❌ | `curl -X POST 'http://localhost:3000/exercise-answer-blanks/save' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<any JSON>'` | [src/exercise-answer-blank/exercise-answer-blank.controller.ts](../src/exercise-answer-blank/exercise-answer-blank.controller.ts) |
| DELETE | `/exercise-answer-blanks/delete/:id` | Delete blank response Removes a blank response from the authenticated student’s answer. | Bearer; STUDENT | `id` | `none` | `none` | 200 | ❌ | ❌ | ✅ | ❌ | ❌ | `curl -X DELETE 'http://localhost:3000/exercise-answer-blanks/delete/:id' -H 'Authorization: Bearer <access-token>'` | [src/exercise-answer-blank/exercise-answer-blank.controller.ts](../src/exercise-answer-blank/exercise-answer-blank.controller.ts) |

### ExerciseAnswerMatch

| Method | Full path | Description | Required access | Path params | Query DTO | Request body | Success | Guest | USER | STUDENT | COACH | ADMIN | cURL example | Source |
|---|---|---|---|---|---|---|---:|:---:|:---:|:---:|:---:|:---:|---|---|
| GET | `/exercise-answer-matches/get-all/:exerciseAnswerId` | List matching responses Returns paginated matching responses for an answer. | Bearer; ADMIN, COACH, STUDENT | `exerciseAnswerId` | `PaginationDto` | `none` | 200 | ❌ | ❌ | ✅ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/exercise-answer-matches/get-all/:exerciseAnswerId' -H 'Authorization: Bearer <access-token>'` | [src/exercise-answer-match/exercise-answer-match.controller.ts](../src/exercise-answer-match/exercise-answer-match.controller.ts) |
| POST | `/exercise-answer-matches/save` | Save matching response Creates or updates the selected right-side text for a matching pair. | Bearer; STUDENT | `none` | `none` | `any` | 201 | ❌ | ❌ | ✅ | ❌ | ❌ | `curl -X POST 'http://localhost:3000/exercise-answer-matches/save' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<any JSON>'` | [src/exercise-answer-match/exercise-answer-match.controller.ts](../src/exercise-answer-match/exercise-answer-match.controller.ts) |
| DELETE | `/exercise-answer-matches/delete/:id` | Delete matching response Removes a matching response from the authenticated student’s answer. | Bearer; STUDENT | `id` | `none` | `none` | 200 | ❌ | ❌ | ✅ | ❌ | ❌ | `curl -X DELETE 'http://localhost:3000/exercise-answer-matches/delete/:id' -H 'Authorization: Bearer <access-token>'` | [src/exercise-answer-match/exercise-answer-match.controller.ts](../src/exercise-answer-match/exercise-answer-match.controller.ts) |

### ExerciseAttempt

| Method | Full path | Description | Required access | Path params | Query DTO | Request body | Success | Guest | USER | STUDENT | COACH | ADMIN | cURL example | Source |
|---|---|---|---|---|---|---|---:|:---:|:---:|:---:|:---:|:---:|---|---|
| POST | `/exercise-attempts/start/:exerciseId` | Start exercise attempt Starts an attempt for the authenticated student. | Bearer; STUDENT | `exerciseId` | `none` | `none` | 201 | ❌ | ❌ | ✅ | ❌ | ❌ | `curl -X POST 'http://localhost:3000/exercise-attempts/start/:exerciseId' -H 'Authorization: Bearer <access-token>'` | [src/exercise-attempt/exercise-attempt.controller.ts](../src/exercise-attempt/exercise-attempt.controller.ts) |
| GET | `/exercise-attempts/get-my-attempts` | List my attempts Returns paginated attempts for the authenticated student. | Bearer; STUDENT | `none` | `PaginationDto` | `none` | 200 | ❌ | ❌ | ✅ | ❌ | ❌ | `curl -X GET 'http://localhost:3000/exercise-attempts/get-my-attempts' -H 'Authorization: Bearer <access-token>'` | [src/exercise-attempt/exercise-attempt.controller.ts](../src/exercise-attempt/exercise-attempt.controller.ts) |
| GET | `/exercise-attempts/get-one/:id` | Get an attempt Returns an attempt and answers, subject to ownership. | Bearer; ADMIN, COACH, STUDENT | `id` | `none` | `none` | 200 | ❌ | ❌ | ✅ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/exercise-attempts/get-one/:id' -H 'Authorization: Bearer <access-token>'` | [src/exercise-attempt/exercise-attempt.controller.ts](../src/exercise-attempt/exercise-attempt.controller.ts) |

### ExerciseOption

| Method | Full path | Description | Required access | Path params | Query DTO | Request body | Success | Guest | USER | STUDENT | COACH | ADMIN | cURL example | Source |
|---|---|---|---|---|---|---|---:|:---:|:---:|:---:|:---:|:---:|---|---|
| GET | `/exercise-options/get-all/:questionId` | List options Lists paginated answer options for a question. | Bearer; ADMIN, COACH | `questionId` | `PaginationDto` | `none` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/exercise-options/get-all/:questionId' -H 'Authorization: Bearer <access-token>'` | [src/exercise-option/exercise-option.controller.ts](../src/exercise-option/exercise-option.controller.ts) |
| POST | `/exercise-options/create` | Create option Adds an answer option to a question. | Bearer; ADMIN, COACH | `none` | `none` | `any` | 201 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X POST 'http://localhost:3000/exercise-options/create' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<any JSON>'` | [src/exercise-option/exercise-option.controller.ts](../src/exercise-option/exercise-option.controller.ts) |
| PATCH | `/exercise-options/update/:id` | Update option Updates option text or correctness. | Bearer; ADMIN, COACH | `id` | `none` | `any` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X PATCH 'http://localhost:3000/exercise-options/update/:id' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<any JSON>'` | [src/exercise-option/exercise-option.controller.ts](../src/exercise-option/exercise-option.controller.ts) |
| DELETE | `/exercise-options/delete/:id` | Delete option Deletes an answer option. | Bearer; ADMIN, COACH | `id` | `none` | `none` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X DELETE 'http://localhost:3000/exercise-options/delete/:id' -H 'Authorization: Bearer <access-token>'` | [src/exercise-option/exercise-option.controller.ts](../src/exercise-option/exercise-option.controller.ts) |

### ExerciseQuestion

| Method | Full path | Description | Required access | Path params | Query DTO | Request body | Success | Guest | USER | STUDENT | COACH | ADMIN | cURL example | Source |
|---|---|---|---|---|---|---|---:|:---:|:---:|:---:|:---:|:---:|---|---|
| GET | `/exercise-questions/get-all/:exerciseId` | List exercise questions Returns paginated questions and answer choices for an exercise. | Bearer; ADMIN, COACH, STUDENT | `exerciseId` | `PaginationDto` | `none` | 200 | ❌ | ❌ | ✅ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/exercise-questions/get-all/:exerciseId' -H 'Authorization: Bearer <access-token>'` | [src/exercise-question/exercise-question.controller.ts](../src/exercise-question/exercise-question.controller.ts) |
| POST | `/exercise-questions/create` | Create exercise question Adds a question to an exercise. Admins and coaches only. | Bearer; ADMIN, COACH | `none` | `none` | `any` | 201 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X POST 'http://localhost:3000/exercise-questions/create' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<any JSON>'` | [src/exercise-question/exercise-question.controller.ts](../src/exercise-question/exercise-question.controller.ts) |
| PATCH | `/exercise-questions/update/:id` | Update exercise question Updates question text, type, points, or position. | Bearer; ADMIN, COACH | `id` | `none` | `any` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X PATCH 'http://localhost:3000/exercise-questions/update/:id' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<any JSON>'` | [src/exercise-question/exercise-question.controller.ts](../src/exercise-question/exercise-question.controller.ts) |
| DELETE | `/exercise-questions/delete/:id` | Delete exercise question Deletes a question and its nested options, blanks, and matching pairs. | Bearer; ADMIN, COACH | `id` | `none` | `none` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X DELETE 'http://localhost:3000/exercise-questions/delete/:id' -H 'Authorization: Bearer <access-token>'` | [src/exercise-question/exercise-question.controller.ts](../src/exercise-question/exercise-question.controller.ts) |

### Flashcard

| Method | Full path | Description | Required access | Path params | Query DTO | Request body | Success | Guest | USER | STUDENT | COACH | ADMIN | cURL example | Source |
|---|---|---|---|---|---|---|---:|:---:|:---:|:---:|:---:|:---:|---|---|
| GET | `/flashcards/get-all-flashcards` | List flashcards Returns public flashcards with examples and linked media using pagination. | Public | `none` | `PaginationDto` | `none` | 200 | ✅ | ✅ | ✅ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/flashcards/get-all-flashcards'` | [src/flashcard/flashcard.controller.ts](../src/flashcard/flashcard.controller.ts) |
| GET | `/flashcards/get-flashcard/:id` | Get a flashcard Returns one flashcard with examples and linked media. | Public | `id` | `none` | `none` | 200 | ✅ | ✅ | ✅ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/flashcards/get-flashcard/:id' -H 'Authorization: Bearer <access-token>'` | [src/flashcard/flashcard.controller.ts](../src/flashcard/flashcard.controller.ts) |
| POST | `/flashcards/create-flashcard` | Create a flashcard Creates a flashcard. Only admins can manage flashcard content. | Bearer; ADMIN | `none` | `none` | `CreateFlashcardDto` | 201 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X POST 'http://localhost:3000/flashcards/create-flashcard' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<CreateFlashcardDto JSON>'` | [src/flashcard/flashcard.controller.ts](../src/flashcard/flashcard.controller.ts) |
| PATCH | `/flashcards/update-flashcard/:id` | Update a flashcard Updates an existing flashcard. Only admins can manage flashcard content. | Bearer; ADMIN | `id` | `none` | `UpdateFlashcardDto` | 200 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X PATCH 'http://localhost:3000/flashcards/update-flashcard/:id' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<UpdateFlashcardDto JSON>'` | [src/flashcard/flashcard.controller.ts](../src/flashcard/flashcard.controller.ts) |
| DELETE | `/flashcards/delete-flashcard/:id` | Delete a flashcard Deletes a flashcard and its related examples, likes, and favorites. | Public | `id` | `none` | `none` | 200 | ✅ | ✅ | ✅ | ✅ | ✅ | `curl -X DELETE 'http://localhost:3000/flashcards/delete-flashcard/:id'` | [src/flashcard/flashcard.controller.ts](../src/flashcard/flashcard.controller.ts) |

### FlashcardCategory

| Method | Full path | Description | Required access | Path params | Query DTO | Request body | Success | Guest | USER | STUDENT | COACH | ADMIN | cURL example | Source |
|---|---|---|---|---|---|---|---:|:---:|:---:|:---:|:---:|:---:|---|---|
| GET | `/flashcard-categories/get-all-flashcard-categories` | List flashcard categories Returns public flashcard categories with pagination. | Public | `none` | `PaginationDto` | `none` | 200 | ✅ | ✅ | ✅ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/flashcard-categories/get-all-flashcard-categories'` | [src/flashcard-category/flashcard-category.controller.ts](../src/flashcard-category/flashcard-category.controller.ts) |
| GET | `/flashcard-categories/get-flashcard-category/:id` | Get flashcard category Returns one category and its flashcards. | Public | `id` | `none` | `none` | 200 | ✅ | ✅ | ✅ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/flashcard-categories/get-flashcard-category/:id' -H 'Authorization: Bearer <access-token>'` | [src/flashcard-category/flashcard-category.controller.ts](../src/flashcard-category/flashcard-category.controller.ts) |
| POST | `/flashcard-categories/create-flashcard-category` | Create category Creates a flashcard category. Admin only. | Bearer; ADMIN | `none` | `none` | `CreateFlashcardCategoryDto` | 201 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X POST 'http://localhost:3000/flashcard-categories/create-flashcard-category' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<CreateFlashcardCategoryDto JSON>'` | [src/flashcard-category/flashcard-category.controller.ts](../src/flashcard-category/flashcard-category.controller.ts) |
| PATCH | `/flashcard-categories/update-flashcard-category/:id` | Update category Updates a category. | Bearer; ADMIN | `id` | `none` | `Partial<CreateFlashcardCategoryDto>` | 200 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X PATCH 'http://localhost:3000/flashcard-categories/update-flashcard-category/:id' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<Partial<CreateFlashcardCategoryDto> JSON>'` | [src/flashcard-category/flashcard-category.controller.ts](../src/flashcard-category/flashcard-category.controller.ts) |
| DELETE | `/flashcard-categories/delete-flashcard-category/:id` | Delete category Deletes a category; flashcards remain and lose the category link. | Bearer; ADMIN | `id` | `none` | `none` | 200 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X DELETE 'http://localhost:3000/flashcard-categories/delete-flashcard-category/:id' -H 'Authorization: Bearer <access-token>'` | [src/flashcard-category/flashcard-category.controller.ts](../src/flashcard-category/flashcard-category.controller.ts) |

### FlashcardExample

| Method | Full path | Description | Required access | Path params | Query DTO | Request body | Success | Guest | USER | STUDENT | COACH | ADMIN | cURL example | Source |
|---|---|---|---|---|---|---|---:|:---:|:---:|:---:|:---:|:---:|---|---|
| GET | `/flashcards/:flashcardId/examples` | List flashcard examples Returns paginated examples for a flashcard. | Public | `flashcardId` | `PaginationDto` | `none` | 200 | ✅ | ✅ | ✅ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/flashcards/:flashcardId/examples' -H 'Authorization: Bearer <access-token>'` | [src/flashcard/flashcard.controller.ts](../src/flashcard/flashcard.controller.ts) |
| POST | `/flashcards/examples/create` | Create a flashcard example Adds an example sentence to a flashcard. Only admins can manage flashcard content. | Bearer; ADMIN | `none` | `none` | `CreateFlashcardExampleDto` | 201 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X POST 'http://localhost:3000/flashcards/examples/create' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<CreateFlashcardExampleDto JSON>'` | [src/flashcard/flashcard.controller.ts](../src/flashcard/flashcard.controller.ts) |
| PATCH | `/flashcards/examples/update/:id` | Update a flashcard example Updates an example sentence. Only admins can manage flashcard content. | Bearer; ADMIN | `id` | `none` | `Partial<CreateFlashcardExampleDto>` | 200 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X PATCH 'http://localhost:3000/flashcards/examples/update/:id' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<Partial<CreateFlashcardExampleDto> JSON>'` | [src/flashcard/flashcard.controller.ts](../src/flashcard/flashcard.controller.ts) |
| DELETE | `/flashcards/examples/delete/:id` | Delete a flashcard example Deletes an example sentence from a flashcard. | Bearer; ADMIN | `id` | `none` | `none` | 200 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X DELETE 'http://localhost:3000/flashcards/examples/delete/:id' -H 'Authorization: Bearer <access-token>'` | [src/flashcard/flashcard.controller.ts](../src/flashcard/flashcard.controller.ts) |

### FlashcardFavorite

| Method | Full path | Description | Required access | Path params | Query DTO | Request body | Success | Guest | USER | STUDENT | COACH | ADMIN | cURL example | Source |
|---|---|---|---|---|---|---|---:|:---:|:---:|:---:|:---:|:---:|---|---|
| POST | `/flashcards/:id/favorite` | Favorite a flashcard Saves a flashcard to the authenticated user’s favorites. | Bearer; any active user role | `id` | `none` | `none` | 201 | ❌ | ✅ | ✅ | ✅ | ✅ | `curl -X POST 'http://localhost:3000/flashcards/:id/favorite' -H 'Authorization: Bearer <access-token>'` | [src/flashcard/flashcard.controller.ts](../src/flashcard/flashcard.controller.ts) |
| DELETE | `/flashcards/:id/favorite` | Remove a favorite Removes a flashcard from the authenticated user’s favorites. | Bearer; any active user role | `id` | `none` | `none` | 200 | ❌ | ✅ | ✅ | ✅ | ✅ | `curl -X DELETE 'http://localhost:3000/flashcards/:id/favorite' -H 'Authorization: Bearer <access-token>'` | [src/flashcard/flashcard.controller.ts](../src/flashcard/flashcard.controller.ts) |

### FlashcardLike

| Method | Full path | Description | Required access | Path params | Query DTO | Request body | Success | Guest | USER | STUDENT | COACH | ADMIN | cURL example | Source |
|---|---|---|---|---|---|---|---:|:---:|:---:|:---:|:---:|:---:|---|---|
| POST | `/flashcards/:id/like` | Like a flashcard Likes a flashcard as the authenticated user. Requires sign-in. | Bearer; any active user role | `id` | `none` | `none` | 201 | ❌ | ✅ | ✅ | ✅ | ✅ | `curl -X POST 'http://localhost:3000/flashcards/:id/like' -H 'Authorization: Bearer <access-token>'` | [src/flashcard/flashcard.controller.ts](../src/flashcard/flashcard.controller.ts) |
| DELETE | `/flashcards/:id/like` | Unlike a flashcard Removes the authenticated user’s like from a flashcard. | Bearer; any active user role | `id` | `none` | `none` | 200 | ❌ | ✅ | ✅ | ✅ | ✅ | `curl -X DELETE 'http://localhost:3000/flashcards/:id/like' -H 'Authorization: Bearer <access-token>'` | [src/flashcard/flashcard.controller.ts](../src/flashcard/flashcard.controller.ts) |

### Grade

| Method | Full path | Description | Required access | Path params | Query DTO | Request body | Success | Guest | USER | STUDENT | COACH | ADMIN | cURL example | Source |
|---|---|---|---|---|---|---|---:|:---:|:---:|:---:|:---:|:---:|---|---|
| GET | `/grades/get-all` | List grades Students see their own grades, coaches see grades for assigned students, and admins see all grades. | Bearer; ADMIN, COACH, STUDENT | `none` | `PaginationDto` | `none` | 200 | ❌ | ❌ | ✅ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/grades/get-all' -H 'Authorization: Bearer <access-token>'` | [src/grade/grade.controller.ts](../src/grade/grade.controller.ts) |
| GET | `/grades/get-one/:id` | Get grade Returns a grade if the authenticated user is allowed to view that student. | Bearer; ADMIN, COACH, STUDENT | `id` | `none` | `none` | 200 | ❌ | ❌ | ✅ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/grades/get-one/:id' -H 'Authorization: Bearer <access-token>'` | [src/grade/grade.controller.ts](../src/grade/grade.controller.ts) |
| POST | `/grades/create` | Grade a submission Creates a grade for a submission and marks it graded. Coaches can grade assigned students only. | Bearer; ADMIN, COACH | `none` | `none` | `GradeDto` | 201 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X POST 'http://localhost:3000/grades/create' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<GradeDto JSON>'` | [src/grade/grade.controller.ts](../src/grade/grade.controller.ts) |
| PATCH | `/grades/update/:id` | Revise a grade Updates a grade and creates an immutable grade revision record. | Bearer; ADMIN, COACH | `id` | `none` | `UpdateGradeDto` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X PATCH 'http://localhost:3000/grades/update/:id' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<UpdateGradeDto JSON>'` | [src/grade/grade.controller.ts](../src/grade/grade.controller.ts) |

### GradeBand

| Method | Full path | Description | Required access | Path params | Query DTO | Request body | Success | Guest | USER | STUDENT | COACH | ADMIN | cURL example | Source |
|---|---|---|---|---|---|---|---:|:---:|:---:|:---:|:---:|:---:|---|---|
| GET | `/grade-bands/get-all/:scaleId` | List grade bands Returns paginated score bands for a grading scale. | Bearer; ADMIN | `scaleId` | `PaginationDto` | `none` | 200 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X GET 'http://localhost:3000/grade-bands/get-all/:scaleId' -H 'Authorization: Bearer <access-token>'` | [src/grade-band/grade-band.controller.ts](../src/grade-band/grade-band.controller.ts) |
| POST | `/grade-bands/create` | Create grade band Adds a percentage band to a grading scale. | Bearer; ADMIN | `none` | `none` | `GradeBandDto` | 201 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X POST 'http://localhost:3000/grade-bands/create' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<GradeBandDto JSON>'` | [src/grade-band/grade-band.controller.ts](../src/grade-band/grade-band.controller.ts) |
| PATCH | `/grade-bands/update/:id` | Update grade band Updates a grading scale band. | Bearer; ADMIN | `id` | `none` | `Partial<GradeBandDto>` | 200 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X PATCH 'http://localhost:3000/grade-bands/update/:id' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<Partial<GradeBandDto> JSON>'` | [src/grade-band/grade-band.controller.ts](../src/grade-band/grade-band.controller.ts) |
| DELETE | `/grade-bands/delete/:id` | Delete grade band Deletes a grading scale band. | Bearer; ADMIN | `id` | `none` | `none` | 200 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X DELETE 'http://localhost:3000/grade-bands/delete/:id' -H 'Authorization: Bearer <access-token>'` | [src/grade-band/grade-band.controller.ts](../src/grade-band/grade-band.controller.ts) |

### GradeRevision

| Method | Full path | Description | Required access | Path params | Query DTO | Request body | Success | Guest | USER | STUDENT | COACH | ADMIN | cURL example | Source |
|---|---|---|---|---|---|---|---:|:---:|:---:|:---:|:---:|:---:|---|---|
| GET | `/grade-revisions/get-all` | List grade revisions Students see their own grade history; coaches see assigned students; admins see all revisions. | Bearer; ADMIN, COACH, STUDENT | `none` | `PaginationDto` | `none` | 200 | ❌ | ❌ | ✅ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/grade-revisions/get-all' -H 'Authorization: Bearer <access-token>'` | [src/grade-revision/grade-revision.controller.ts](../src/grade-revision/grade-revision.controller.ts) |
| GET | `/grade-revisions/get-one/:id` | Get grade revision Returns one grade revision when the user can view the related student grade. | Bearer; ADMIN, COACH, STUDENT | `id` | `none` | `none` | 200 | ❌ | ❌ | ✅ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/grade-revisions/get-one/:id' -H 'Authorization: Bearer <access-token>'` | [src/grade-revision/grade-revision.controller.ts](../src/grade-revision/grade-revision.controller.ts) |

### GradingScale

| Method | Full path | Description | Required access | Path params | Query DTO | Request body | Success | Guest | USER | STUDENT | COACH | ADMIN | cURL example | Source |
|---|---|---|---|---|---|---|---:|:---:|:---:|:---:|:---:|:---:|---|---|
| GET | `/grading-scales/get-all` | List grading scales Returns paginated grading scales and their score bands. | Public | `none` | `PaginationDto` | `none` | 200 | ✅ | ✅ | ✅ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/grading-scales/get-all'` | [src/grading-scale/grading-scale.controller.ts](../src/grading-scale/grading-scale.controller.ts) |
| GET | `/grading-scales/get-one/:id` | Get grading scale Returns a scale and its bands. | Public | `id` | `none` | `none` | 200 | ✅ | ✅ | ✅ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/grading-scales/get-one/:id' -H 'Authorization: Bearer <access-token>'` | [src/grading-scale/grading-scale.controller.ts](../src/grading-scale/grading-scale.controller.ts) |
| POST | `/grading-scales/create` | Create grading scale Creates a grading scale. Admin only. | Bearer; ADMIN | `none` | `none` | `GradingScaleDto` | 201 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X POST 'http://localhost:3000/grading-scales/create' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<GradingScaleDto JSON>'` | [src/grading-scale/grading-scale.controller.ts](../src/grading-scale/grading-scale.controller.ts) |
| PATCH | `/grading-scales/update/:id` | Update grading scale Updates a grading scale. | Bearer; ADMIN | `id` | `none` | `Partial<GradingScaleDto>` | 200 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X PATCH 'http://localhost:3000/grading-scales/update/:id' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<Partial<GradingScaleDto> JSON>'` | [src/grading-scale/grading-scale.controller.ts](../src/grading-scale/grading-scale.controller.ts) |
| DELETE | `/grading-scales/delete/:id` | Delete grading scale Deletes a scale and its bands. | Bearer; ADMIN | `id` | `none` | `none` | 200 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X DELETE 'http://localhost:3000/grading-scales/delete/:id' -H 'Authorization: Bearer <access-token>'` | [src/grading-scale/grading-scale.controller.ts](../src/grading-scale/grading-scale.controller.ts) |

### GroupStudent

| Method | Full path | Description | Required access | Path params | Query DTO | Request body | Success | Guest | USER | STUDENT | COACH | ADMIN | cURL example | Source |
|---|---|---|---|---|---|---|---:|:---:|:---:|:---:|:---:|:---:|---|---|
| GET | `/group-students/get-my-groups` | List my groups Returns active class groups for the authenticated student. | Bearer; STUDENT | `none` | `PaginationDto` | `none` | 200 | ❌ | ❌ | ✅ | ❌ | ❌ | `curl -X GET 'http://localhost:3000/group-students/get-my-groups' -H 'Authorization: Bearer <access-token>'` | [src/group-student/group-student.controller.ts](../src/group-student/group-student.controller.ts) |
| GET | `/group-students/get-group-students/:groupId` | List group students Returns active students in a group. Coaches can access only their own groups. | Bearer; ADMIN, COACH | `groupId` | `PaginationDto` | `none` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/group-students/get-group-students/:groupId' -H 'Authorization: Bearer <access-token>'` | [src/group-student/group-student.controller.ts](../src/group-student/group-student.controller.ts) |
| POST | `/group-students/add-student` | Add a student to a group Adds or reactivates a student membership. Coaches can manage only their groups. | Bearer; ADMIN, COACH | `none` | `none` | `AddGroupStudentDto` | 201 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X POST 'http://localhost:3000/group-students/add-student' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<AddGroupStudentDto JSON>'` | [src/group-student/group-student.controller.ts](../src/group-student/group-student.controller.ts) |
| PATCH | `/group-students/remove-student/:groupId/:studentId` | Remove a student from a group Marks membership inactive and keeps its history. Coaches can manage only their groups. | Bearer; ADMIN, COACH | `groupId, studentId` | `none` | `none` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X PATCH 'http://localhost:3000/group-students/remove-student/:groupId/:studentId' -H 'Authorization: Bearer <access-token>'` | [src/group-student/group-student.controller.ts](../src/group-student/group-student.controller.ts) |

### LiveSession

| Method | Full path | Description | Required access | Path params | Query DTO | Request body | Success | Guest | USER | STUDENT | COACH | ADMIN | cURL example | Source |
|---|---|---|---|---|---|---|---:|:---:|:---:|:---:|:---:|:---:|---|---|
| POST | `/live-sessions/create-live-session` | Create a live session Creates a scheduled session for the authenticated coach. Admins may provide a coach profile ID. | Bearer; ADMIN, COACH | `none` | `none` | `SessionDto` | 201 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X POST 'http://localhost:3000/live-sessions/create-live-session' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<SessionDto JSON>'` | [src/live-session/live-session.controller.ts](../src/live-session/live-session.controller.ts) |
| GET | `/live-sessions/get-all-live-sessions` | List live sessions Returns paginated live sessions with coach, group, and participant data. | Bearer; ADMIN, COACH | `none` | `PaginationDto` | `none` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/live-sessions/get-all-live-sessions' -H 'Authorization: Bearer <access-token>'` | [src/live-session/live-session.controller.ts](../src/live-session/live-session.controller.ts) |
| GET | `/live-sessions/get-live-session/:id` | Get a live session Returns one live session and its participants. | Bearer; ADMIN, COACH | `id` | `none` | `none` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/live-sessions/get-live-session/:id' -H 'Authorization: Bearer <access-token>'` | [src/live-session/live-session.controller.ts](../src/live-session/live-session.controller.ts) |
| PATCH | `/live-sessions/update-live-session/:id` | Update a live session Updates scheduling or meeting information. | Bearer; ADMIN, COACH | `id` | `none` | `Partial<SessionDto>` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X PATCH 'http://localhost:3000/live-sessions/update-live-session/:id' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<Partial<SessionDto> JSON>'` | [src/live-session/live-session.controller.ts](../src/live-session/live-session.controller.ts) |
| DELETE | `/live-sessions/delete-live-session/:id` | Delete a live session Deletes a live session and its participant records. | Bearer; ADMIN, COACH | `id` | `none` | `none` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X DELETE 'http://localhost:3000/live-sessions/delete-live-session/:id' -H 'Authorization: Bearer <access-token>'` | [src/live-session/live-session.controller.ts](../src/live-session/live-session.controller.ts) |

### LiveSessionParticipant

| Method | Full path | Description | Required access | Path params | Query DTO | Request body | Success | Guest | USER | STUDENT | COACH | ADMIN | cURL example | Source |
|---|---|---|---|---|---|---|---:|:---:|:---:|:---:|:---:|:---:|---|---|
| GET | `/live-session-participants/get-session-participants/:sessionId` | List session participants Returns paginated participants for a live session. | Bearer; ADMIN, COACH | `sessionId` | `PaginationDto` | `none` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/live-session-participants/get-session-participants/:sessionId' -H 'Authorization: Bearer <access-token>'` | [src/live-session-participant/live-session-participant.controller.ts](../src/live-session-participant/live-session-participant.controller.ts) |
| POST | `/live-session-participants/join/:sessionId` | Join a live session Registers the authenticated student as a session participant. | Bearer; STUDENT | `sessionId` | `none` | `none` | 201 | ❌ | ❌ | ✅ | ❌ | ❌ | `curl -X POST 'http://localhost:3000/live-session-participants/join/:sessionId' -H 'Authorization: Bearer <access-token>'` | [src/live-session-participant/live-session-participant.controller.ts](../src/live-session-participant/live-session-participant.controller.ts) |
| PATCH | `/live-session-participants/leave/:sessionId` | Leave a live session Records the authenticated student leaving a session. | Bearer; STUDENT | `sessionId` | `none` | `none` | 200 | ❌ | ❌ | ✅ | ❌ | ❌ | `curl -X PATCH 'http://localhost:3000/live-session-participants/leave/:sessionId' -H 'Authorization: Bearer <access-token>'` | [src/live-session-participant/live-session-participant.controller.ts](../src/live-session-participant/live-session-participant.controller.ts) |

### MatchingPair

| Method | Full path | Description | Required access | Path params | Query DTO | Request body | Success | Guest | USER | STUDENT | COACH | ADMIN | cURL example | Source |
|---|---|---|---|---|---|---|---:|:---:|:---:|:---:|:---:|:---:|---|---|
| GET | `/matching-pairs/get-all/:questionId` | List matching pairs Returns paginated matching pairs for a question. | Bearer; ADMIN, COACH | `questionId` | `PaginationDto` | `none` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/matching-pairs/get-all/:questionId' -H 'Authorization: Bearer <access-token>'` | [src/matching-pair/matching-pair.controller.ts](../src/matching-pair/matching-pair.controller.ts) |
| POST | `/matching-pairs/create` | Create matching pair Adds a left and right text pair to a question. | Bearer; ADMIN, COACH | `none` | `none` | `any` | 201 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X POST 'http://localhost:3000/matching-pairs/create' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<any JSON>'` | [src/matching-pair/matching-pair.controller.ts](../src/matching-pair/matching-pair.controller.ts) |
| PATCH | `/matching-pairs/update/:id` | Update matching pair Updates a matching pair. | Bearer; ADMIN, COACH | `id` | `none` | `any` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X PATCH 'http://localhost:3000/matching-pairs/update/:id' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<any JSON>'` | [src/matching-pair/matching-pair.controller.ts](../src/matching-pair/matching-pair.controller.ts) |
| DELETE | `/matching-pairs/delete/:id` | Delete matching pair Deletes a matching pair. | Bearer; ADMIN, COACH | `id` | `none` | `none` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X DELETE 'http://localhost:3000/matching-pairs/delete/:id' -H 'Authorization: Bearer <access-token>'` | [src/matching-pair/matching-pair.controller.ts](../src/matching-pair/matching-pair.controller.ts) |

### MediaContent

| Method | Full path | Description | Required access | Path params | Query DTO | Request body | Success | Guest | USER | STUDENT | COACH | ADMIN | cURL example | Source |
|---|---|---|---|---|---|---|---:|:---:|:---:|:---:|:---:|:---:|---|---|
| GET | `/media-content/get-all` | List published media Returns published video and podcast content with pagination. | Public | `none` | `PaginationDto` | `none` | 200 | ✅ | ✅ | ✅ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/media-content/get-all' -H 'Authorization: Bearer <access-token>'` | [src/media-content/media-content.controller.ts](../src/media-content/media-content.controller.ts) |
| GET | `/media-content/admin-get-all` | List all media content Returns media content in every status for administrators. | Public | `none` | `PaginationDto` | `none` | 200 | ✅ | ✅ | ✅ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/media-content/admin-get-all'` | [src/media-content/media-content.controller.ts](../src/media-content/media-content.controller.ts) |
| GET | `/media-content/get-one/:id` | Get published media Returns one published video or podcast and linked files. | Public | `id` | `none` | `none` | 200 | ✅ | ✅ | ✅ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/media-content/get-one/:id' -H 'Authorization: Bearer <access-token>'` | [src/media-content/media-content.controller.ts](../src/media-content/media-content.controller.ts) |
| POST | `/media-content/submit` | Submit media content Coaches submit videos or podcasts for admin review; admins may create records directly. | Bearer; ADMIN, COACH | `none` | `none` | `MediaContentDto` | 201 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X POST 'http://localhost:3000/media-content/submit' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<MediaContentDto JSON>'` | [src/media-content/media-content.controller.ts](../src/media-content/media-content.controller.ts) |
| PATCH | `/media-content/update/:id` | Update media content Updates content details or status. | Bearer; ADMIN | `id` | `none` | `Partial<MediaContentDto>` | 200 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X PATCH 'http://localhost:3000/media-content/update/:id' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<Partial<MediaContentDto> JSON>'` | [src/media-content/media-content.controller.ts](../src/media-content/media-content.controller.ts) |
| DELETE | `/media-content/delete/:id` | Delete media content Deletes a media content record. | Bearer; ADMIN | `id` | `none` | `none` | 200 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X DELETE 'http://localhost:3000/media-content/delete/:id' -H 'Authorization: Bearer <access-token>'` | [src/media-content/media-content.controller.ts](../src/media-content/media-content.controller.ts) |

### MediaFile

| Method | Full path | Description | Required access | Path params | Query DTO | Request body | Success | Guest | USER | STUDENT | COACH | ADMIN | cURL example | Source |
|---|---|---|---|---|---|---|---:|:---:|:---:|:---:|:---:|:---:|---|---|
| POST | `/media/upload-media` | Upload a media file Uploads a file (up to 50 MB) to the configured Supabase Storage bucket and creates its Prisma metadata record. Coaches and admins can upload. | Bearer; ADMIN, COACH | `none` | `none` | `UploadMediaDto` | 201 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X POST 'http://localhost:3000/media/upload-media' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<UploadMediaDto JSON>'` | [src/media/media.controller.ts](../src/media/media.controller.ts) |
| GET | `/media/get-all-media` | List media metadata Returns a paginated list of all media records. This administrative listing may include files linked to private records. | Bearer; ADMIN | `none` | `PaginationDto` | `none` | 200 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X GET 'http://localhost:3000/media/get-all-media' -H 'Authorization: Bearer <access-token>'` | [src/media/media.controller.ts](../src/media/media.controller.ts) |
| GET | `/media/get-media/:id` | Get media metadata Returns one media record to an admin or to the coach who uploaded it. | Bearer; ADMIN, COACH | `id` | `none` | `none` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/media/get-media/:id' -H 'Authorization: Bearer <access-token>'` | [src/media/media.controller.ts](../src/media/media.controller.ts) |
| PATCH | `/media/update-media/:id` | Replace a media file Uploads the replacement file to Supabase Storage, updates the Prisma record, then removes the previous object. Coaches can replace their own uploads; admins can replace any media. | Bearer; ADMIN, COACH | `id` | `none` | `UpdateMediaDto` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X PATCH 'http://localhost:3000/media/update-media/:id' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<UpdateMediaDto JSON>'` | [src/media/media.controller.ts](../src/media/media.controller.ts) |
| DELETE | `/media/delete-media/:id` | Delete media metadata Deletes both the Supabase Storage object and its Prisma metadata. Coaches can delete their own uploads; admins can delete any media. | Bearer; ADMIN, COACH | `id` | `none` | `none` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X DELETE 'http://localhost:3000/media/delete-media/:id' -H 'Authorization: Bearer <access-token>'` | [src/media/media.controller.ts](../src/media/media.controller.ts) |

### MediaLike

| Method | Full path | Description | Required access | Path params | Query DTO | Request body | Success | Guest | USER | STUDENT | COACH | ADMIN | cURL example | Source |
|---|---|---|---|---|---|---|---:|:---:|:---:|:---:|:---:|:---:|---|---|
| GET | `/media-likes/get-my-media-likes` | List my media likes Returns the authenticated user’s liked media content with pagination. | Bearer; any active user role | `none` | `PaginationDto` | `none` | 200 | ❌ | ✅ | ✅ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/media-likes/get-my-media-likes' -H 'Authorization: Bearer <access-token>'` | [src/media-like/media-like.controller.ts](../src/media-like/media-like.controller.ts) |
| POST | `/media-likes/like/:mediaContentId` | Like media content Adds a like for the authenticated user. Sign-in is required. | Bearer; any active user role | `mediaContentId` | `none` | `none` | 201 | ❌ | ✅ | ✅ | ✅ | ✅ | `curl -X POST 'http://localhost:3000/media-likes/like/:mediaContentId' -H 'Authorization: Bearer <access-token>'` | [src/media-like/media-like.controller.ts](../src/media-like/media-like.controller.ts) |
| DELETE | `/media-likes/unlike/:mediaContentId` | Unlike media content Removes the authenticated user’s like from media content. | Bearer; any active user role | `mediaContentId` | `none` | `none` | 200 | ❌ | ✅ | ✅ | ✅ | ✅ | `curl -X DELETE 'http://localhost:3000/media-likes/unlike/:mediaContentId' -H 'Authorization: Bearer <access-token>'` | [src/media-like/media-like.controller.ts](../src/media-like/media-like.controller.ts) |

### Notification

| Method | Full path | Description | Required access | Path params | Query DTO | Request body | Success | Guest | USER | STUDENT | COACH | ADMIN | cURL example | Source |
|---|---|---|---|---|---|---|---:|:---:|:---:|:---:|:---:|:---:|---|---|
| POST | `/notifications/create-notification` | Create a notification Creates a notification for a user. Only admins can create notifications through this route. | Bearer; ADMIN | `none` | `none` | `CreateNotificationDto` | 201 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X POST 'http://localhost:3000/notifications/create-notification' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<CreateNotificationDto JSON>'` | [src/notification/notification.controller.ts](../src/notification/notification.controller.ts) |
| GET | `/notifications/get-all-notifications` | List my notifications Returns the authenticated user’s notifications and unread count with pagination. | Bearer; any active user role | `none` | `PaginationDto` | `none` | 200 | ❌ | ✅ | ✅ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/notifications/get-all-notifications' -H 'Authorization: Bearer <access-token>'` | [src/notification/notification.controller.ts](../src/notification/notification.controller.ts) |
| GET | `/notifications/get-notification/:id` | Get a notification Returns one notification owned by the authenticated user. Admins can inspect any notification. | Bearer; any active user role | `id` | `none` | `none` | 200 | ❌ | ✅ | ✅ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/notifications/get-notification/:id' -H 'Authorization: Bearer <access-token>'` | [src/notification/notification.controller.ts](../src/notification/notification.controller.ts) |
| PATCH | `/notifications/mark-read/:id` | Mark a notification read Marks an owned notification as read and records the read time. | Bearer; any active user role | `id` | `none` | `none` | 200 | ❌ | ✅ | ✅ | ✅ | ✅ | `curl -X PATCH 'http://localhost:3000/notifications/mark-read/:id' -H 'Authorization: Bearer <access-token>'` | [src/notification/notification.controller.ts](../src/notification/notification.controller.ts) |
| PATCH | `/notifications/mark-unread/:id` | Mark a notification unread Marks an owned notification as unread and clears its read time. | Bearer; any active user role | `id` | `none` | `none` | 200 | ❌ | ✅ | ✅ | ✅ | ✅ | `curl -X PATCH 'http://localhost:3000/notifications/mark-unread/:id' -H 'Authorization: Bearer <access-token>'` | [src/notification/notification.controller.ts](../src/notification/notification.controller.ts) |
| DELETE | `/notifications/delete-notification/:id` | Delete a notification Deletes an owned notification. | Bearer; any active user role | `id` | `none` | `none` | 200 | ❌ | ✅ | ✅ | ✅ | ✅ | `curl -X DELETE 'http://localhost:3000/notifications/delete-notification/:id' -H 'Authorization: Bearer <access-token>'` | [src/notification/notification.controller.ts](../src/notification/notification.controller.ts) |

### QuestionBlank

| Method | Full path | Description | Required access | Path params | Query DTO | Request body | Success | Guest | USER | STUDENT | COACH | ADMIN | cURL example | Source |
|---|---|---|---|---|---|---|---:|:---:|:---:|:---:|:---:|:---:|---|---|
| GET | `/question-blanks/get-all/:questionId` | List question blanks Lists paginated blanks and accepted answers for a question. | Bearer; ADMIN, COACH | `questionId` | `PaginationDto` | `none` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/question-blanks/get-all/:questionId' -H 'Authorization: Bearer <access-token>'` | [src/question-blank/question-blank.controller.ts](../src/question-blank/question-blank.controller.ts) |
| POST | `/question-blanks/create` | Create question blank Adds a positioned blank to a fill-in-the-blank question. | Bearer; ADMIN, COACH | `none` | `none` | `any` | 201 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X POST 'http://localhost:3000/question-blanks/create' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<any JSON>'` | [src/question-blank/question-blank.controller.ts](../src/question-blank/question-blank.controller.ts) |
| PATCH | `/question-blanks/update/:id` | Update question blank Updates the position of a question blank. | Bearer; ADMIN, COACH | `id` | `none` | `any` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X PATCH 'http://localhost:3000/question-blanks/update/:id' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<any JSON>'` | [src/question-blank/question-blank.controller.ts](../src/question-blank/question-blank.controller.ts) |
| DELETE | `/question-blanks/delete/:id` | Delete question blank Deletes a blank and its accepted answers. | Bearer; ADMIN, COACH | `id` | `none` | `none` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X DELETE 'http://localhost:3000/question-blanks/delete/:id' -H 'Authorization: Bearer <access-token>'` | [src/question-blank/question-blank.controller.ts](../src/question-blank/question-blank.controller.ts) |

### StudentCoach

| Method | Full path | Description | Required access | Path params | Query DTO | Request body | Success | Guest | USER | STUDENT | COACH | ADMIN | cURL example | Source |
|---|---|---|---|---|---|---|---:|:---:|:---:|:---:|:---:|:---:|---|---|
| POST | `/coach-students/create-coach-student` | Assign a coach to a student Creates a coach-student relationship using profile IDs. | Bearer; ADMIN, COACH | `none` | `none` | `CreateCoachStudentDto` | 201 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X POST 'http://localhost:3000/coach-students/create-coach-student' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<CreateCoachStudentDto JSON>'` | [src/coach-student/coach-student.controller.ts](../src/coach-student/coach-student.controller.ts) |
| GET | `/coach-students/get-all-coach-students` | List coach-student relationships Returns a paginated list of coach-student assignments. | Bearer; ADMIN, COACH | `none` | `PaginationDto` | `none` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/coach-students/get-all-coach-students' -H 'Authorization: Bearer <access-token>'` | [src/coach-student/coach-student.controller.ts](../src/coach-student/coach-student.controller.ts) |
| GET | `/coach-students/get-coach-student/:studentId/:coachId` | Get a coach-student relationship Finds the assignment identified by both profile IDs. | Bearer; ADMIN, COACH | `studentId, coachId` | `none` | `none` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/coach-students/get-coach-student/:studentId/:coachId' -H 'Authorization: Bearer <access-token>'` | [src/coach-student/coach-student.controller.ts](../src/coach-student/coach-student.controller.ts) |
| DELETE | `/coach-students/delete-coach-student/:studentId/:coachId` | Remove a coach-student relationship Deletes the assignment identified by both profile IDs. | Bearer; ADMIN, COACH | `studentId, coachId` | `none` | `none` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X DELETE 'http://localhost:3000/coach-students/delete-coach-student/:studentId/:coachId' -H 'Authorization: Bearer <access-token>'` | [src/coach-student/coach-student.controller.ts](../src/coach-student/coach-student.controller.ts) |

### StudentProfile

| Method | Full path | Description | Required access | Path params | Query DTO | Request body | Success | Guest | USER | STUDENT | COACH | ADMIN | cURL example | Source |
|---|---|---|---|---|---|---|---:|:---:|:---:|:---:|:---:|:---:|---|---|
| POST | `/students/create-student` | Create a student profile Creates a student profile for an existing application user. | Bearer; ADMIN, COACH | `none` | `none` | `CreateStudentDto` | 201 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X POST 'http://localhost:3000/students/create-student' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<CreateStudentDto JSON>'` | [src/student/student.controller.ts](../src/student/student.controller.ts) |
| GET | `/students/get-all-students` | List students Returns a paginated list of student profiles. | Bearer; ADMIN, COACH | `none` | `PaginationDto` | `none` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/students/get-all-students' -H 'Authorization: Bearer <access-token>'` | [src/student/student.controller.ts](../src/student/student.controller.ts) |
| GET | `/students/get-student/:id` | Get a student Returns one student profile by its profile ID. | Bearer; ADMIN, COACH | `id` | `none` | `none` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/students/get-student/:id' -H 'Authorization: Bearer <access-token>'` | [src/student/student.controller.ts](../src/student/student.controller.ts) |
| PATCH | `/students/update-student/:id` | Update a student Updates fields on an existing student profile. | Bearer; ADMIN, COACH | `id` | `none` | `UpdateStudentDto` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X PATCH 'http://localhost:3000/students/update-student/:id' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<UpdateStudentDto JSON>'` | [src/student/student.controller.ts](../src/student/student.controller.ts) |
| DELETE | `/students/delete-student/:id` | Delete a student Deletes a student profile by its profile ID. | Bearer; ADMIN, COACH | `id` | `none` | `none` | 200 | ❌ | ❌ | ❌ | ✅ | ✅ | `curl -X DELETE 'http://localhost:3000/students/delete-student/:id' -H 'Authorization: Bearer <access-token>'` | [src/student/student.controller.ts](../src/student/student.controller.ts) |

### TeamMember

| Method | Full path | Description | Required access | Path params | Query DTO | Request body | Success | Guest | USER | STUDENT | COACH | ADMIN | cURL example | Source |
|---|---|---|---|---|---|---|---:|:---:|:---:|:---:|:---:|:---:|---|---|
| POST | `/team-members/create-team-member` | Create a team member Creates an organization team member with optional user and photo links. | Bearer; ADMIN | `none` | `none` | `CreateTeamMemberDto` | 201 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X POST 'http://localhost:3000/team-members/create-team-member' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<CreateTeamMemberDto JSON>'` | [src/team-member/team-member.controller.ts](../src/team-member/team-member.controller.ts) |
| GET | `/team-members/get-all-team-members` | List team members Returns a paginated list of team members, including linked users, organizations, and photos. | Bearer; ADMIN | `none` | `PaginationDto` | `none` | 200 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X GET 'http://localhost:3000/team-members/get-all-team-members' -H 'Authorization: Bearer <access-token>'` | [src/team-member/team-member.controller.ts](../src/team-member/team-member.controller.ts) |
| GET | `/team-members/get-team-member/:id` | Get a team member Returns one team member and its linked user, organization, and photo. | Bearer; ADMIN | `id` | `none` | `none` | 200 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X GET 'http://localhost:3000/team-members/get-team-member/:id' -H 'Authorization: Bearer <access-token>'` | [src/team-member/team-member.controller.ts](../src/team-member/team-member.controller.ts) |
| PATCH | `/team-members/update-team-member/:id` | Update a team member Updates fields or linked records on an existing team member. | Bearer; ADMIN | `id` | `none` | `UpdateTeamMemberDto` | 200 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X PATCH 'http://localhost:3000/team-members/update-team-member/:id' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<UpdateTeamMemberDto JSON>'` | [src/team-member/team-member.controller.ts](../src/team-member/team-member.controller.ts) |
| DELETE | `/team-members/delete-team-member/:id` | Delete a team member Deletes a team member by its ID. | Bearer; ADMIN | `id` | `none` | `none` | 200 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X DELETE 'http://localhost:3000/team-members/delete-team-member/:id' -H 'Authorization: Bearer <access-token>'` | [src/team-member/team-member.controller.ts](../src/team-member/team-member.controller.ts) |

### Testimonial

| Method | Full path | Description | Required access | Path params | Query DTO | Request body | Success | Guest | USER | STUDENT | COACH | ADMIN | cURL example | Source |
|---|---|---|---|---|---|---|---:|:---:|:---:|:---:|:---:|:---:|---|---|
| GET | `/testimonials/get-all-testimonials` | List testimonials Returns paginated training center testimonials with their optional photos. | Public | `none` | `PaginationDto` | `none` | 200 | ✅ | ✅ | ✅ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/testimonials/get-all-testimonials'` | [src/testimonial/testimonial.controller.ts](../src/testimonial/testimonial.controller.ts) |
| GET | `/testimonials/get-testimonial/:id` | Get a testimonial Returns one testimonial and its optional photo. | Public | `id` | `none` | `none` | 200 | ✅ | ✅ | ✅ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/testimonials/get-testimonial/:id' -H 'Authorization: Bearer <access-token>'` | [src/testimonial/testimonial.controller.ts](../src/testimonial/testimonial.controller.ts) |
| POST | `/testimonials/create-testimonial` | Create a testimonial Creates a training center testimonial. Admin only. | Bearer; ADMIN | `none` | `none` | `TestimonialDto` | 201 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X POST 'http://localhost:3000/testimonials/create-testimonial' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<TestimonialDto JSON>'` | [src/testimonial/testimonial.controller.ts](../src/testimonial/testimonial.controller.ts) |
| PATCH | `/testimonials/update-testimonial/:id` | Update a testimonial Updates testimonial text, attribution, or photo. | Bearer; ADMIN | `id` | `none` | `Partial<TestimonialDto>` | 200 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X PATCH 'http://localhost:3000/testimonials/update-testimonial/:id' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<Partial<TestimonialDto> JSON>'` | [src/testimonial/testimonial.controller.ts](../src/testimonial/testimonial.controller.ts) |
| DELETE | `/testimonials/delete-testimonial/:id` | Delete a testimonial Deletes a testimonial. Admin only. | Bearer; ADMIN | `id` | `none` | `none` | 200 | ❌ | ❌ | ❌ | ❌ | ✅ | `curl -X DELETE 'http://localhost:3000/testimonials/delete-testimonial/:id' -H 'Authorization: Bearer <access-token>'` | [src/testimonial/testimonial.controller.ts](../src/testimonial/testimonial.controller.ts) |

### User

| Method | Full path | Description | Required access | Path params | Query DTO | Request body | Success | Guest | USER | STUDENT | COACH | ADMIN | cURL example | Source |
|---|---|---|---|---|---|---|---:|:---:|:---:|:---:|:---:|:---:|---|---|
| GET | `/auth/me` | Get the authenticated application user Validates the bearer access token and returns the matching active application user. | Public | `none` | `none` | `none` | 200 | ✅ | ✅ | ✅ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/auth/me'` | [src/auth/auth.controller.ts](../src/auth/auth.controller.ts) |
| POST | `/auth/sign-up` | Create a Supabase account and application user Registers credentials with Supabase Auth and creates the matching Prisma user profile. | Public | `none` | `none` | `SignUpDto` | 201 | ✅ | ✅ | ✅ | ✅ | ✅ | `curl -X POST 'http://localhost:3000/auth/sign-up' -H 'Content-Type: application/json' -d '<SignUpDto JSON>'` | [src/auth/auth.controller.ts](../src/auth/auth.controller.ts) |
| POST | `/auth/sign-in` | Sign in with email and password Authenticates with Supabase and returns the application user and token session. | Public | `none` | `none` | `SignInDto` | 201 | ✅ | ✅ | ✅ | ✅ | ✅ | `curl -X POST 'http://localhost:3000/auth/sign-in' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<SignInDto JSON>'` | [src/auth/auth.controller.ts](../src/auth/auth.controller.ts) |
| POST | `/auth/sign-out` | Sign out and revoke Supabase sessions Uses the bearer access token to sign the user out of Supabase. | Public | `none` | `none` | `none` | 201 | ✅ | ✅ | ✅ | ✅ | ✅ | `curl -X POST 'http://localhost:3000/auth/sign-out'` | [src/auth/auth.controller.ts](../src/auth/auth.controller.ts) |
| POST | `/auth/refresh` | Exchange a refresh token for a new session Validates the Supabase refresh token and returns a new access and refresh token session. | Public | `none` | `none` | `RefreshTokenDto` | 201 | ✅ | ✅ | ✅ | ✅ | ✅ | `curl -X POST 'http://localhost:3000/auth/refresh' -H 'Authorization: Bearer <access-token>' -H 'Content-Type: application/json' -d '<RefreshTokenDto JSON>'` | [src/auth/auth.controller.ts](../src/auth/auth.controller.ts) |
| GET | `/user-avatar/me` | Get my avatar Returns the authenticated user and their current avatar metadata. | Bearer; any active user role | `none` | `none` | `none` | 200 | ❌ | ✅ | ✅ | ✅ | ✅ | `curl -X GET 'http://localhost:3000/user-avatar/me' -H 'Authorization: Bearer <access-token>'` | [src/user-avatar/user-avatar.controller.ts](../src/user-avatar/user-avatar.controller.ts) |
| PATCH | `/user-avatar/me` | Upload or replace my avatar Uploads an image to Supabase Storage, sets it as the authenticated user avatar, and removes the previous avatar file. | Bearer; any active user role | `none` | `none` | `none` | 200 | ❌ | ✅ | ✅ | ✅ | ✅ | `curl -X PATCH 'http://localhost:3000/user-avatar/me' -H 'Authorization: Bearer <access-token>'` | [src/user-avatar/user-avatar.controller.ts](../src/user-avatar/user-avatar.controller.ts) |
| DELETE | `/user-avatar/me` | Delete my avatar Clears the authenticated user avatar and removes its file from Supabase Storage. | Bearer; any active user role | `none` | `none` | `none` | 200 | ❌ | ✅ | ✅ | ✅ | ✅ | `curl -X DELETE 'http://localhost:3000/user-avatar/me' -H 'Authorization: Bearer <access-token>'` | [src/user-avatar/user-avatar.controller.ts](../src/user-avatar/user-avatar.controller.ts) |
## Request DTO contracts

The global `ValidationPipe` enables `whitelist` and `transform`. DTO-decorated JSON bodies reject/strip fields according to the validators below. Many controllers accept `any` or inline object bodies; those bodies have no class-validator schema in code and are listed as `TODO: verify`.

| DTO | Fields / validation | Used by |
|---|---|---|
| `AnnouncementDto` | title: `string`, required; IsString, MinLength(1)<br>content: `string`, required; IsString, MinLength(1)<br>publishedAt: `string`, optional; IsOptional, IsDateString<br>expiresAt: `string`, optional; IsOptional, IsDateString | `src/announcement/announcement.dto.ts` |
| `ArticleDto` | title: `string`, required; IsString, MinLength(1)<br>slug: `string`, required; IsString, MinLength(1)<br>body: `string`, required; IsString, MinLength(1)<br>excerpt: `string`, optional; IsOptional, IsString<br>categoryId: `string`, optional; IsOptional, IsString<br>coverImageId: `string`, optional; IsOptional, IsString<br>status: `ContentStatus`, optional; IsOptional, IsEnum(ContentStatus) | `src/article/article.dto.ts` |
| `CreateAssignmentDto` | title: `string`, required; IsString, MinLength(1)<br>description: `string`, optional; IsOptional, IsString<br>instructions: `string`, optional; IsOptional, IsString<br>status: `AssignmentStatus`, optional; IsOptional, IsEnum(AssignmentStatus)<br>attachmentId: `string`, optional; IsOptional, IsString<br>dueDate: `string`, optional; IsOptional, IsDateString<br>maxScore: `number`, optional; IsOptional, IsNumber<br>coachId: `string`, optional; IsOptional, IsString | `src/assignment/dto/assignment.dto.ts` |
| `CreateAssignmentSubmissionDto` | assignmentId: `string`, required; IsString<br>content: `string`, optional; IsOptional, IsString<br>content: `string`, optional; IsOptional, IsString<br>status: `SubmissionStatus`, optional; IsOptional, IsEnum(SubmissionStatus) | `src/assignment-submission/dto/assignment-submission.dto.ts` |
| `UpdateAssignmentSubmissionDto` | content: `string`, optional; IsOptional, IsString<br>status: `SubmissionStatus`, optional; IsOptional, IsEnum(SubmissionStatus) | `src/assignment-submission/dto/assignment-submission.dto.ts` |
| `RefreshTokenDto` | refreshToken: `string`, required; IsString, MinLength(1) | `src/auth/dto/refresh-token.dto.ts` |
| `SignInDto` | email: `string`, required; IsEmail<br>password: `string`, required; IsString, MinLength(1) | `src/auth/dto/sign-in.dto.ts` |
| `SignUpDto` | email: `string`, required; IsEmail<br>password: `string`, required; IsString, MinLength(8)<br>firstName: `string`, optional; IsOptional, IsString<br>lastName: `string`, optional; IsOptional, IsString | `src/auth/dto/sign-up.dto.ts` |
| `CreateCoachDto` | userId: `string`, required; IsUUID<br>bio: `string`, optional; IsOptional, IsString<br>expertise: `string`, optional; IsOptional, IsString<br>qualifications: `string`, optional; IsOptional, IsString | `src/coach/dto/create-coach.dto.ts` |
| `CreateCoachStudentDto` | studentId: `string`, required; IsString<br>coachId: `string`, required; IsString | `src/coach-student/dto/create-coach-student.dto.ts` |
| `CreateContentApprovalDto` | mediaContentId: `string`, required; IsString<br>status: `ApprovalStatus`, required; IsEnum(ApprovalStatus)<br>comment: `string`, optional; IsOptional, IsString | `src/content-approval/dto/create-content-approval.dto.ts` |
| `ContentCategoryDto` | name: `string`, required; IsString, MinLength(1)<br>description: `string`, optional; IsOptional, IsString | `src/content-category/content-category.dto.ts` |
| `CreateEmailApprovalDto` | campaignId: `string`, required; IsString<br>status: `ApprovalStatus`, required; IsEnum(ApprovalStatus)<br>comment: `string`, optional; IsOptional, IsString | `src/email-approval/dto/create-email-approval.dto.ts` |
| `CreateEmailCampaignDto` | title: `string`, required; IsString, MinLength(1)<br>subject: `string`, required; IsString, MinLength(1)<br>body: `string`, required; IsString, MinLength(1) | `src/email-campaign/dto/create-email-campaign.dto.ts` |
| `CreateEmailRecipientDto` | campaignId: `string`, required; IsString<br>email: `string`, required; IsEmail | `src/email-recipient/dto/create-email-recipient.dto.ts` |
| `UpdateEmailRecipientDto` | status: `EmailRecipientStatus`, required; IsEnum(EmailRecipientStatus) | `src/email-recipient/dto/update-email-recipient.dto.ts` |
| `CreateFlashcardExampleDto` | sentence: `string`, required; IsString, MinLength(1)<br>translation: `string`, optional; IsOptional, IsString<br>flashcardId: `string`, required; IsString | `src/flashcard/dto/create-flashcard-example.dto.ts` |
| `CreateFlashcardDto` | front: `string`, required; IsString, MinLength(1)<br>back: `string`, required; IsString, MinLength(1)<br>pronunciation: `string`, optional; IsOptional, IsString<br>explanation: `string`, optional; IsOptional, IsString<br>categoryId: `string`, optional; IsOptional, IsString<br>imageId: `string`, optional; IsOptional, IsString<br>audioId: `string`, optional; IsOptional, IsString | `src/flashcard/dto/create-flashcard.dto.ts` |
| `CreateFlashcardCategoryDto` | name: `string`, required; IsString, MinLength(1)<br>description: `string`, optional; IsOptional, IsString | `src/flashcard-category/dto/flashcard-category.dto.ts` |
| `GradeDto` | submissionId: `string`, required; IsString<br>score: `number`, required; IsNumber, Min(0)<br>maxScore: `number`, required; IsNumber, Min(0)<br>feedback: `string`, optional; IsOptional, IsString | `src/grade/grade.dto.ts` |
| `UpdateGradeDto` | score: `number`, required; IsNumber, Min(0)<br>maxScore: `number`, required; IsNumber, Min(0)<br>feedback: `string`, optional; IsOptional, IsString<br>reason: `GradeRevisionReason`, optional; IsOptional, IsEnum(GradeRevisionReason)<br>comment: `string`, optional; IsOptional, IsString | `src/grade/grade.dto.ts` |
| `GradeBandDto` | label: `string`, required; IsString, MinLength(1)<br>minPercent: `number`, required; IsNumber, Min(0)<br>maxPercent: `number`, required; IsNumber, Min(0)<br>scaleId: `string`, required; IsString | `src/grade-band/grade-band.dto.ts` |
| `GradingScaleDto` | name: `string`, required; IsString, MinLength(1)<br>description: `string`, optional; IsOptional, IsString | `src/grading-scale/grading-scale.dto.ts` |
| `AddGroupStudentDto` | groupId: `string`, required; IsString, MinLength(1)<br>studentId: `string`, required; IsString, MinLength(1) | `src/group-student/group-student.dto.ts` |
| `CreateMediaDto` | storageKey: `string`, required; IsString, MinLength(1)<br>bucket: `string`, required; IsString, MinLength(1)<br>url: `string`, optional; IsOptional, IsString<br>fileName: `string`, required; IsString, MinLength(1)<br>mimeType: `string`, required; IsString, MinLength(1)<br>type: `MediaType`, required; IsEnum(MediaType)<br>size: `number`, required; IsInt, Min(0) | `src/media/dto/create-media.dto.ts` |
| `UpdateMediaDto` | type: `MediaType`, optional; IsOptional, IsEnum(MediaType) | `src/media/dto/update-media.dto.ts` |
| `UploadMediaDto` | type: `MediaType`, required; IsEnum(MediaType) | `src/media/dto/upload-media.dto.ts` |
| `MediaContentDto` | title: `string`, required; IsString, MinLength(1)<br>mediaFileId: `string`, required; IsString<br>description: `string`, optional; IsOptional, IsString<br>categoryId: `string`, optional; IsOptional, IsString<br>thumbnailId: `string`, optional; IsOptional, IsString<br>status: `ContentStatus`, optional; IsOptional, IsEnum(ContentStatus) | `src/media-content/media-content.dto.ts` |
| `CreateNotificationDto` | userId: `string`, required; IsUUID<br>title: `string`, required; IsString, MinLength(1)<br>message: `string`, required; IsString, MinLength(1)<br>type: `NotificationType`, optional; IsOptional, IsEnum(NotificationType) | `src/notification/dto/create-notification.dto.ts` |
| `CreateStudentDto` | userId: `string`, required; IsUUID<br>dateOfBirth: `string`, optional; IsOptional, IsDateString<br>address: `string`, optional; IsOptional, IsString<br>bio: `string`, optional; IsOptional, IsString | `src/student/dto/create-student.dto.ts` |
| `CreateTeamMemberDto` | name: `string`, required; IsString, MinLength(1)<br>position: `string`, optional; IsOptional, IsString<br>bio: `string`, optional; IsOptional, IsString<br>userId: `string`, optional; IsOptional, IsUUID<br>photoId: `string`, optional; IsOptional, IsString | `src/team-member/dto/create-team-member.dto.ts` |
| `TestimonialDto` | name: `string`, required; IsString, MinLength(1)<br>content: `string`, required; IsString, MinLength(1)<br>position: `string`, optional; IsOptional, IsString<br>photoId: `string`, optional; IsOptional, IsString | `src/testimonial/testimonial.dto.ts` |

### Multipart media requests

- `POST /media/upload-media`: multipart fields `file` (required binary, 50 MB cap) and `type` (required enum `IMAGE|AUDIO|VIDEO|DOCUMENT|OTHER`).
- `PATCH /media/update-media/:id`: multipart `file` (required, 50 MB cap), `type` optional.
- `PATCH /user-avatar/me`: multipart `file` required image, 10 MB cap. The controller enforces image MIME prefix in the service.

## Errors

Nest errors use the standard envelope, for example `{ "statusCode": 401, "message": "Bearer access token required", "error": "Unauthorized" }`.

| Status | Meaning in this codebase | Example shape |
|---:|---|---|
| 400 | DTO/global validation, bad input, or explicit service validation | `{ "statusCode": 400, "message": "...", "error": "Bad Request" }` |
| 401 | Missing/invalid bearer token, inactive/missing app user, or invalid credentials/session | `{ "statusCode": 401, "message": "...", "error": "Unauthorized" }` |
| 403 | Role, ownership, coach/student relationship, or resource-access check fails | `{ "statusCode": 403, "message": "...", "error": "Forbidden" }` |
| 404 | Referenced record is absent or intentionally hidden | `{ "statusCode": 404, "message": "...", "error": "Not Found" }` |
| 409 | Existing account conflict during signup | `{ "statusCode": 409, "message": "An account with this email already exists", "error": "Conflict" }` |
| 500 | Unexpected Prisma, SMTP, or integration failure not translated by a service | `{ "statusCode": 500, "message": "Internal server error" }` |

## Data flow

### Overall architecture

```mermaid
flowchart LR
  C[Client] --> N[NestJS controller / route]
  N --> G[Global AuthGuard unless @Public]
  G --> V[Global ValidationPipe]
  V --> S[Feature service]
  S --> P[PrismaService / PostgreSQL]
  S --> SB[Supabase Auth or Storage]
  S --> M[MailSender / Gmail SMTP]
  P --> R[HTTP JSON response]
  SB --> R
  M --> R
```

- `ConfigModule.forRoot({ isGlobal: true })` loads environment variables.
- `AuthGuard` verifies Supabase bearer tokens with `auth.getUser`, reads the matching Prisma User, checks ACTIVE status, and enforces `@Roles`.
- `ValidationPipe` runs globally with `whitelist: true` and `transform: true`. DTO fields without class-validator decorators are not runtime-validated.
- Prisma uses the generated client with `PrismaPg` and `DATABASE_URL`. BigInt media sizes are converted to JavaScript numbers by media service methods.
- Media binary data is uploaded to Supabase Storage; Prisma stores metadata. Media replacement uploads a new object, updates metadata, then removes the prior object.
- Signup uses Supabase `auth.signUp`; email confirmation delivery is handled by Supabase Auth SMTP configuration, while `emailRedirectTo` comes from `EMAIL_REDIRECT_URL`. Sign-in updates Prisma `lastLoginAt` and verification time.
- Email campaigns/approvals are persisted in Prisma. No campaign send route or background email queue is registered. `MailSenderService` uses Nodemailer/Gmail when called by other code.
- No cache, queue, scheduled job, webhook controller, or event bus was found in `src`.

### Authentication flow

```mermaid
sequenceDiagram
  participant Client
  participant AuthController
  participant AuthService
  participant SupabaseAuth
  participant Prisma
  Client->>AuthController: POST /auth/sign-up
  AuthController->>AuthService: validated SignUpDto
  AuthService->>Prisma: check email conflict
  AuthService->>SupabaseAuth: auth.signUp(email,password,redirect)
  AuthService->>Prisma: create User with Supabase UUID
  AuthService-->>Client: user + session/message
  Client->>AuthController: protected request + Bearer token
  AuthController->>SupabaseAuth: AuthGuard getUser(token)
  AuthGuard->>Prisma: find User + active status
  AuthGuard-->>Client: 401/403 or handler execution
```

### Core content and learning flows

- Admin-authored resources (flashcards, categories, articles, scales, announcements, testimonial, group/class structure) call a controller, validate DTOs when present, then Prisma service operations. Public reads are restricted to published articles/media and currently published announcements where the service applies such filters.
- Coaches create assignments/sessions/content under CoachProfile; students submit assignments, start exercises, save answers, join sessions, and see own grades/groups. Service methods enforce ownership and coach assignment in specific resources.
- Media content approval records an approval and updates media status in a Prisma transaction. Email approval similarly creates approval history and updates campaign status.
- Group memberships are soft-removed by setting `leftAt`, so history remains.
- Grades are created against a submission and mark it GRADED; grade updates create a GradeRevision in a transaction.

## Authentication and authorization

- Roles are `USER`, `STUDENT`, `COACH`, `ADMIN`; Prisma defaults new users to `USER`. Supabase authenticates identity; role is read from Prisma `User.role`. Role assignment is not exposed by signup DTO and is therefore not user-selectable during signup.
- Guest/public access is granted only by `@Public()` route metadata.
- Routes with `@Roles(...)` require one of those roles; routes with no route/class role metadata require a valid active user of any role.
- Resource services can impose additional ownership/relationship rules; representative examples: media uploader ownership, grades/grade revisions for own or coach-assigned students, GroupStudent coach ownership, notification owner, exercise attempt owner.
- Missing or invalid token => 401; valid token lacking a required role or ownership => 403.

```mermaid
flowchart TD
  A[Request] --> B{Public metadata?}
  B -- yes --> H[Handler]
  B -- no --> C{Bearer token present?}
  C -- no --> U[401 Unauthorized]
  C -- yes --> D[Supabase getUser(token)]
  D -- invalid --> U
  D -- valid --> E[Find Prisma User by Supabase UUID]
  E -- absent/inactive --> U
  E -- active --> F{Required @Roles?}
  F -- none --> H
  F -- role matches --> H
  F -- mismatch --> X[403 Forbidden]
  H --> G{Service ownership checks?}
  G -- fails --> X
  G -- passes --> R[Response]
```

## TODO: verify

- Many body parameters use `any` or anonymous TypeScript object types (notably exercise nested answer/content routes, some linking routes, and older class/assignment routes). Their exact accepted JSON shape and validation rules cannot be stated from runtime validators; see route table body column and DTO coverage.
- `@Public()` skips all AuthGuard work, including account status and role checks. Public endpoints should only return intentionally public data; review routes that return categories, testimonials, team, or flashcards if unpublished records exist.
- Several controller descriptions claim access restrictions that are not mirrored by service owner checks (for example admin/coach class-group CRUD and some assignment target/group routes). The access matrix reports the guard-level check; ownership checks are called out only where observed in service code.
- The ExerciseController calls `ExerciseService` through its private `prisma` member using bracket access; confirm intended service boundary. Some exercise nested save routes accept `any` bodies and should receive typed DTO validation.
- `POST /assignments/create-assignment` accepts optional `coachId` for admins, but verify behavior when an admin provides an invalid profile ID (Prisma FK error).
- `PATCH /grade-revisions` does not exist; revisions are created as a side effect of grade update.
- Swagger documents status/summary metadata but many routes do not specify every possible response status. Error list above describes Nest and explicit service behavior, not an exhaustive per-route guarantee.
- Per-route success payload schemas and fully populated example bodies are not declared consistently in controllers. The route inventory gives each body DTO and the DTO section records fields and validators, but `<DTO JSON>`/`<any JSON>` are templates rather than copy-ready examples; exact response payloads need controller/service return-shape verification before this document can claim that requirement is complete.

## Inventory summary

- Controller endpoints found: **190**.
- Endpoint rows documented: **190**.
- `TODO: verify` items: **6**.

