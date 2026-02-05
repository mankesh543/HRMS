import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function testManagerPermissions() {
  try {
    console.log('🧪 Testing Manager Permission Fix...\n');
    
    // Get manager user
    const manager = await prisma.team.findUnique({
      where: { email: 'manager@investationteam.com' },
      include: {
        customRole: true,
      },
    });

    if (!manager || !manager.customRole) {
      console.log('❌ Manager or custom role not found');
      return;
    }

    const permissions = manager.customRole.permissions as any;
    console.log('📋 Current Manager Permissions Structure:');
    console.log(JSON.stringify(permissions, null, 2));

    console.log('\n🔍 Testing Key Permission Checks:');

    // Test team module
    console.log('\n👥 Team Module:');
    const teamPerms = permissions.team || [];
    console.log(`   - Has 'add': ${Array.isArray(teamPerms) ? teamPerms.includes('add') : false}`);
    console.log(`   - Has 'create': ${Array.isArray(teamPerms) ? teamPerms.includes('create') : false}`);

    // Test teams module (plural)
    console.log('\n👥 Teams Module (plural):');
    const teamsPerms = permissions.teams || [];
    console.log(`   - Has 'add': ${Array.isArray(teamsPerms) ? teamsPerms.includes('add') : false}`);
    console.log(`   - Has 'create': ${Array.isArray(teamsPerms) ? teamsPerms.includes('create') : false}`);

    // Test organization module
    console.log('\n📁 Organization Module:');
    const orgPerms = permissions.organization || [];
    console.log(`   - Has 'add': ${Array.isArray(orgPerms) ? orgPerms.includes('add') : false}`);
    console.log(`   - Has 'create': ${Array.isArray(orgPerms) ? orgPerms.includes('create') : false}`);

    // Frontend simulation test
    console.log('\n🎯 Frontend Permission Simulation:');
    
    const simulatePermissionCheck = (module: string, action: string) => {
      const modulePermissions = permissions[module];
      if (!modulePermissions) return false;
      if (Array.isArray(modulePermissions)) {
        return modulePermissions.map((a: string) => a.toLowerCase()).includes(action.toLowerCase());
      }
      return false;
    };

    console.log(`   - team + add: ${simulatePermissionCheck('team', 'add')}`);
    console.log(`   - teams + add: ${simulatePermissionCheck('teams', 'add')}`);
    console.log(`   - organization + add: ${simulatePermissionCheck('organization', 'add')}`);

    if (simulatePermissionCheck('team', 'add') && simulatePermissionCheck('organization', 'add')) {
      console.log('\n🎉 SUCCESS! Manager should now be able to use Add buttons!');
    } else {
      console.log('\n❌ FAILED! Manager still missing add permissions');
    }

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testManagerPermissions();