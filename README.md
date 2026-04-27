# SiamBoretec Piling Precheck System (PPS)

A comprehensive digital workflow application designed to streamline piling construction operations. This system digitizes the precheck, mobilization, material specification, and field testing phases to prevent human error and ensure structural integrity.

## 🛠️ Tech Stack
* **Framework:** Next.js (React)
* **Styling:** Tailwind CSS
* **Desktop Wrapper:** Electron & electron-builder
* **IDE:** Built and optimized for Cursor

---

## 👥 User Roles & Features

1. **Pile Technician:**
   * **Initiate Precheck:** Creates new orders linked to active Project IDs.
   * **Log Field Test:** Records engineering tests (e.g., Dynamic Load Tests) with strict engineering value validations and mandatory evidence uploads.
2. **Site Surveyor:**
   * **Plan Mobilization:** Schedules machinery deliveries with a mandatory 3-day advance notice and real-time inventory checks.
3. **Project Manager:**
   * **Specify Materials:** Dynamically calculates budget line items with an automatic 15% overhead buffer and <80% inventory warnings.
   * **Approve Report:** Final gateway to approve prechecks (locked until all field tests are 100% complete).

---

## 🚀 How to Run in Cursor (Development Mode)

If you are opening this project for the first time on a new PC, follow these steps:

### 1. Prerequisites
Ensure you have the following installed on your system:
* [Node.js](https://nodejs.org/) (LTS Version recommended)
* [Git](https://git-scm.com/)

### 2. Installation
Open the integrated terminal in Cursor (`` Ctrl + ` ``) and run:

```bash
# Clone the repository
git clone [https://github.com/YOUR-USERNAME/siamboretec-final-build.git](https://github.com/YOUR-USERNAME/siamboretec-final-build.git)

# Navigate into the project directory
cd siamboretec-final-build

# Install all required dependencies
npm install
