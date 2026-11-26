
# BOARDING HOUSE MANAGEMENT - NHOM 13

## 1. Technology Stack

- Frontend: React + Vite
- Backend: Node.js + Express
- Database: MongoDB Atlas + Mongoose
- State Management: Redux Toolkit
- HTTP Client: Axios
- Authentication: JWT
- Roles: owner, tenant

## 2. Base URL

http://localhost:5000/api

## 3. Authentication

Protected APIs require:

Authorization: Bearer <token>

## 4. Response Format

Success:

{
  "success": true,
  "message": "Success",
  "data": {}
}

Error:

{
  "success": false,
  "message": "Error message"
}

Authentication responses retain the existing
user and token fields.

## 5. HTTP Status Codes

- 200: Success
- 201: Created
- 400: Bad Request
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found
- 409: Conflict
- 500: Internal Server Error

## 6. Authentication APIs

POST /auth/register
POST /auth/login
GET  /auth/me

## 7. Building APIs - Owner

GET    /buildings
GET    /buildings/:id
POST   /buildings
PUT    /buildings/:id
DELETE /buildings/:id

## 8. Room APIs - Owner

GET    /rooms
GET    /rooms/:id
POST   /rooms
PUT    /rooms/:id
DELETE /rooms/:id

Filter:
GET /rooms?buildingId=<id>

## 9. Tenant APIs - Owner

GET /tenants
GET /tenants/:id

Only tenants associated with the owner.


## 10. Contract APIs - Owner

GET  /contracts
GET  /contracts/options
GET  /contracts/:id
POST /contracts
PUT  /contracts/:id

Filters:

GET /contracts?status=active
GET /contracts?roomId=<id>
GET /contracts?tenantId=<id>

Contract options:

GET /contracts/options

Returns available rooms belonging to the authenticated owner.

Contract creation:

- roomId: required
- tenantId or tenantEmail: required
- startDate: required
- endDate: required
- monthlyRent: required
- deposit: optional
- note: optional

Do not send tenantId and tenantEmail together.

Contract creation and room occupation are executed
within a MongoDB transaction.

Contract updates:

- endDate
- monthlyRent
- deposit
- note
- status

Contract statuses:

- pending
- active
- expired
- terminated

Only active contracts can be updated.

Terminating or marking a contract as expired releases
the room if no other active or pending contract exists.

All endpoints require authentication and owner role.
Owners can only access contracts under their management.


## 11. Meter Reading APIs - Owner

GET  /meter-readings
POST /meter-readings
PUT  /meter-readings/:id

## 12. Invoice APIs - Owner

GET   /invoices
GET   /invoices/:id
POST  /invoices
PATCH /invoices/:id/status

## 13. Maintenance APIs

Owner:

GET   /maintenance
PATCH /maintenance/:id/status

Tenant:

POST /maintenance
GET  /tenant/maintenance

## 14. Tenant Portal APIs

GET /tenant/room
GET /tenant/contract
GET /tenant/invoices
GET /tenant/maintenance
GET /tenant/profile
PUT /tenant/profile

## 15. Dashboard APIs

GET /dashboard/owner
GET /dashboard/tenant

## 16. Database Models

- User
- Building
- Room
- Contract
- MeterReading
- Invoice
- Maintenance

## 17. Security Rules

- Never commit .env files.
- Never expose passwords or JWT secrets.
- Hash passwords before saving.
- Validate all request data.
- Check user roles on the backend.
- Owners can only access their own properties.
- Tenants can only access their own records.
- Public registration must not grant owner privileges.
- Calculate invoice totals on the backend.

## 18. Git Rules

- Do not commit directly to main.
- Develop features on separate branches.
- Create pull requests before merging.
- Use clear commit messages.
- Do not modify shared files without discussion.

## 19. Naming Conventions

Models: PascalCase
Variables: camelCase
API URLs: kebab-case
React Components: PascalCase

## 20. Implementation Status

Authentication: implemented.

Other endpoints: planned.
Each member must implement and test
their assigned endpoints.
