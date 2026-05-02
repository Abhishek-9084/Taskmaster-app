const API = 'http://localhost:5000/api';

async function fetchAPI(endpoint, method = 'GET', body = null, token = null) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  
  const options = { method, headers };
  if (body) options.body = JSON.stringify(body);
  
  const res = await fetch(`${API}${endpoint}`, options);
  const data = await res.json();
  if (!res.ok) throw new Error(JSON.stringify(data));
  return data;
}

async function runTests() {
  try {
    console.log('--- Starting End-to-End Tests ---');

    // 1. Authentication (Signup)
    console.log('\n1. Testing Signup for Admin User...');
    const adminData = await fetchAPI('/auth/register', 'POST', {
      name: 'Admin User',
      email: `admin_${Date.now()}@test.com`,
      password: 'password123'
    });
    const adminToken = adminData.token;
    console.log('✔ Admin Signup Successful');

    console.log('Testing Signup for Member User...');
    const memberData = await fetchAPI('/auth/register', 'POST', {
      name: 'Member User',
      email: `member_${Date.now()}@test.com`,
      password: 'password123'
    });
    const memberEmail = memberData.user.email;
    const memberToken = memberData.token;
    console.log('✔ Member Signup Successful');

    // 2. Project Creation (Admin)
    console.log('\n2. Testing Project Creation...');
    const projectData = await fetchAPI('/projects', 'POST', {
      name: 'New Website Launch',
      description: 'Redesigning the corporate website'
    }, adminToken);
    const projectId = projectData.id;
    console.log('✔ Project Created Successfully');

    // 3. Team Management & Role-Based Access
    console.log('\n3. Testing Team Management (Adding Member)...');
    await fetchAPI(`/projects/${projectId}/members`, 'POST', {
      email: memberEmail,
      role: 'MEMBER'
    }, adminToken);
    console.log('✔ Member added successfully by Admin');

    console.log('Testing RBAC: Member tries to add another user (Should Fail)...');
    try {
      await fetchAPI(`/projects/${projectId}/members`, 'POST', {
        email: 'someother@user.com',
        role: 'MEMBER'
      }, memberToken);
      console.error('❌ Failed: Member was able to add users!');
    } catch (err) {
      if (err.message.includes('Only admins')) {
        console.log('✔ RBAC Success: Member blocked from adding users (403 Forbidden)');
      } else {
        throw err;
      }
    }

    // 4. Task Creation, Assignment & Status Tracking
    console.log('\n4. Testing Task Creation & Assignment...');
    const pastDate = new Date();
    pastDate.setDate(pastDate.getDate() - 2);

    const taskData = await fetchAPI(`/projects/${projectId}/tasks`, 'POST', {
      title: 'Design Homepage',
      description: 'Create Figma mocks',
      dueDate: pastDate.toISOString(),
      assigneeId: memberData.user.id
    }, adminToken);
    const taskId = taskData.id;
    console.log('✔ Task Created & Assigned to Member successfully');

    console.log('Testing Status Tracking (Update Task)...');
    await fetchAPI(`/dashboard/task/${taskId}`, 'PATCH', {
      status: 'IN_PROGRESS'
    }, memberToken);
    console.log('✔ Task status updated to IN_PROGRESS by Member');

    // 5. Dashboard (Tasks, Status, Overdue)
    console.log('\n5. Testing Dashboard Aggregation for Member...');
    const dashData = await fetchAPI('/dashboard', 'GET', null, memberToken);
    
    console.log('Dashboard Data Received:', {
      totalTasks: dashData.totalTasks,
      overdue: dashData.overdue,
      statusCounts: dashData.statusCounts
    });

    if (dashData.totalTasks >= 1 && dashData.overdue >= 1 && dashData.statusCounts.IN_PROGRESS >= 1) {
      console.log('✔ Dashboard data accurately reflects the assigned overdue task');
    } else {
      console.error('❌ Dashboard data incorrect');
    }

    console.log('\n--- All Features Verified Successfully! ---');

  } catch (error) {
    console.error('Test Failed:', error.message);
  }
}

runTests();
