# Domain Model – UW Lost-and-Found Web Application

## Overview
This domain model defines the core data objects and relationships for the UW Lost-and-Found system that centralizes item intake and claim management for the SLC, PAC, and CIF desks.

The system supports:
- Staff uploading found items
- Students and visitors browsing items
- Secure item claiming with ID verification
- Audit logs for accountability
- Notifications for potential matches or claim updates

---

## Entities

### **User**
Represents a student, visitor, or staff member.
- `user_id`
- `name`
- `email`
- `role` (student, visitor, staff)
- `watcard_number` (nullable)
- `driver_license` (nullable)
- `created_at`

---

### **Item**
Represents a lost-and-found object.
- `item_id`
- `description`
- `category` (e.g., electronics, clothing, cards)
- `location_found` (SLC / PAC / CIF)
- `date_found`
- `status` (unclaimed, claimed)
- `image_url`
- `found_by_desk`
- `created_at`

---

### **Claim**
Represents a request to claim an item.
- `claim_id`
- `item_id` (FK)
- `claimer_user_id` (FK)
- `claimer_id_type` (WatCard / Driver’s Licence)
- `claimer_id_value`
- `claim_date`
- `image_proof_url`
- `review_requested` (true/false)

---

### **AuditLog**
Tracks all updates for accountability.
- `log_id`
- `item_id` (FK)
- `action` (added, updated, claimed)
- `user_id` (FK)
- `timestamp`
- `notes`

---

### **Notification**
Messages sent to users about items or claims.
- `notification_id`
- `user_id` (FK)
- `message`
- `sent_at`
- `read` (boolean)

---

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

---

### User → Notification  
- **1 User → Many Notifications**

---

## UML Class Diagram (Textual)

