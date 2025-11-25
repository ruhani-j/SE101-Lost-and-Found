# Domain Model – UW Lost-and-Found Web Application

## Overview
This domain model defines the core data objects and relationships for the UW Lost-and-Found system that centralizes item intake and claim management for the SLC, PAC, and CIF desks.

The system supports:
- Staff uploading found items
- Students and visitors browsing items
- Secure item claiming with ID verification
- Audit logs for accountability

---

## Entities

### **User**
Represents a student or staff member.
- `user_id`
- `name`
- `email`
- `role` (student, staff)
- `watcard_number` (nullable)
- `created_at`

---

### **Item**
Represents a lost-and-found object.
- `item_id`
- `description` (nullable)
- `category` (e.g., electronics, clothing, cards)
- `location_found`
- `pickup_at` (SLC / PAC / CIF)
- `date_found`
- `status` (unclaimed, claimed, deleted)
- `image_url`
- `created_at`

---

### **Claim**
An event that represents the claiming of an item.
- `claim_id`
- `item_id` (FK)
- `claimer_user_id` (FK)
- `claim_date`
- `claim_location` (SLC / PAC / CIF)

---

### **AuditLog**
Tracks all updates for accountability.
- `log_id`
- `item_id` (FK)
- `action` (added, updated, claimed)
- `user_id` (FK)
- `timestamp`

## Relationships

### User → Item  
- Students/visitors do **not** create items.  
- Staff create Item entries.  
**1 Staff → Many Items**

---

### User → Claim  
- **1 User can make many Claims**  
- **1 Claim belongs to exactly 1 User**

---

### Item → Claim  
- **One item can be claimed at most once**  
- After claiming, it remains visible for a retention period.

---

### Item → AuditLog  
- **1 Item → Many Audit Logs**

