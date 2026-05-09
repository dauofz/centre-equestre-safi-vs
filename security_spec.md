# Security Specification - Centre Équestre Safi

## Data Invariants
1. A Member must have a valid UID matching their Auth ID.
2. Only Admins can change user roles.
3. Horse health records and hoof care records must belong to an existing horse.
4. Transactions must be linked to a member (except generic expenses).
5. Only verified users (staff/admins) can write to horse management collections.

## The Dirty Dozen Payloads (Rejection Targets)
1. **Self-Promotion**: Member tries to set their own role to 'admin'.
2. **Identity Spoofing**: User tries to create a member doc with a UID they don't own.
3. **Orphaned Health Record**: Creating a health record for a horse ID that doesn't exist.
4. **Illegal Transaction Update**: Regular user tries to change the status of a paid invoice to 'unpaid'.
5. **Ghost Field Injection**: Adding `isDeveloper: true` to a horse document.
6. **Negative Stock**: Trying to set stock quantity to -50.
7. **Bypassing Verification**: User with `email_verified: false` trying to edit club settings.
8. **Unauthorized Deletion**: Standard rider trying to delete a horse record.
9. **Spamming Alerts**: Creating 10,000 alerts (system should limit size).
10. **Shadow Finance**: Creating a transaction without an order number.
11. **Future Timestamp**: Setting `createdAt` to a date in 2030.
12. **PII Leak**: Non-admin trying to list all member phone numbers.

## Test Runner
See `firestore.rules.test.ts` for implementation.
