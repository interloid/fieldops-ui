# Customer Dashboard — Required API Endpoints & Payload Structures

This document specifies the backend API endpoints and JSON payload structures required by `src/features/dashboard/components/customer-dashboard.tsx`.

---

## 1. Customer Profile & Sites (`/customers`)

Used to resolve the logged-in customer's organization, contract/SLA tier, service locations, and delivery points.

### `GET /customers`
**Response (`200 OK`)**
```json
[
  {
    "id": "cust-1",
    "name": "Pepsi",
    "industry": "Beverage Manufacturing",
    "tier": "Enterprise",
    "accountManager": "Vikram Sharma",
    "phone": "+91 22 4000 1100",
    "email": "ops@pepsi.example.com",
    "locations": [
      {
        "id": "loc-1",
        "name": "Andheri Bottling Plant",
        "address": "MIDC Phase II, Andheri East",
        "city": "Mumbai",
        "deliveryPoints": [
          {
            "id": "dp-1",
            "name": "Loading Bay 2",
            "contactName": "Ramesh Nair",
            "contactPhone": "+91 98200 11223",
            "instructions": "Check in at security gate B"
          }
        ]
      }
    ]
  }
]
```

---

## 2. Service Cases (`/cases`)

Used for the **Open Cases** KPI, **Recent Service Requests** list, **Case Detail**, and **Create New Case** modal.

### `GET /cases`
**Query Params (optional):** `?customerId=<id>` or `?customerName=<name>`

**Response (`200 OK`)**
```json
[
  {
    "id": "CS-1089",
    "caseNo": "1089",
    "customerName": "Pepsi",
    "subject": "Secondary Chiller Unit B Refrigerant Pressure Drop",
    "description": "Chiller pressure gauge fluctuating below 2.4 bar during peak bottling shifts.",
    "serviceType": "Emergency",
    "priority": "Critical",
    "location": "Andheri Bottling Plant · Rooftop Plant Room",
    "status": "In Review",
    "createdAt": "2026-10-09",
    "workOrderNo": "WO-4028"
  }
]
```

### `POST /cases`
**Request Body**
```json
{
  "customerName": "Pepsi",
  "subject": "Conveyor Optical Sensor Calibration",
  "description": "Bay 2 palletizing sensor misdetecting crate batches.",
  "serviceType": "Repair",
  "priority": "High",
  "location": "Pune Warehouse · Bay 2"
}
```

**Response (`201 Created`)**: Returns the created `ServiceCase` object.

---

## 3. Work Orders (`/work-orders`)

Used for **Active Work Orders**, **Completed Jobs**, **On-Time SLA %**, and live job tracking.

### `GET /work-orders`
**Query Params (optional):** `?customerId=<id>`

**Response (`200 OK`)**
```json
[
  {
    "id": "wo-4028",
    "workOrderNo": "WO-4028",
    "title": "Secondary Chiller Unit B Inspection",
    "customerName": "Pepsi",
    "location": "Andheri Bottling Plant",
    "serviceType": "Emergency",
    "priority": "Critical",
    "status": "In Progress",
    "scheduledDate": "2026-10-10T09:00:00Z",
    "completedAt": null,
    "slaDueAt": "2026-10-10T13:00:00Z",
    "technician": {
      "id": "tech-1",
      "name": "Rajesh Sharma",
      "role": "Senior HVAC Technician"
    }
  }
]
```

---

## 4. Assets (`/assets`)

Used for the **Registered Equipment / Assets** KPI and asset health breakdown.

### `GET /assets`
**Query Params (optional):** `?customerId=<id>`

**Response (`200 OK`)**
```json
[
  {
    "id": "asset-1",
    "assetTag": "AST-CH-002",
    "name": "Trane Chiller Unit B",
    "category": "HVAC",
    "customerName": "Pepsi",
    "location": "Andheri Bottling Plant",
    "status": "Operational",
    "lastServicedAt": "2026-09-15"
  }
]
```

---

## 5. Optional Aggregated Endpoint (`GET /dashboard/customer-summary`)

If you want a single-request summary for the Customer Dashboard instead of 4 parallel fetches:

**Response (`200 OK`)**
```json
{
  "customer": {
    "id": "cust-1",
    "name": "Pepsi",
    "tier": "Enterprise"
  },
  "kpis": {
    "openCases": 3,
    "activeWorkOrders": 4,
    "completedJobs": 18,
    "totalAssets": 24,
    "serviceLocations": 5,
    "slaCompliancePercent": 96.4
  },
  "recentCases": [],
  "activeWorkOrders": []
}
```
