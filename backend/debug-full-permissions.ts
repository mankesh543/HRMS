import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function debugFullPermissions() {
  try {
    console.log('🔍 Full Permission System Debug...\n');
    
    // Get all roles and their permissions
    const roles = await prisma.role.findMany({
      orderBy: { name: 'asc' }
    });
    
    console.log('📋 All Roles in Database:');
    roles.forEach(role => {
      console.log(`\n🎭 ${role.name} Role:`);
      console.log(`   ID: ${role.id}`);
      console.log(`   Permissions:`, JSON.stringify(role.permissions, null, 4));
    });
    
    // Get manager user specifically
    console.log('\n\n👤 Manager User Details:');
    const manager = await prisma.team.findUnique({
      where: { email: 'manager@investationteam.com' },
      include: {
        customRole: {
          select: {
            id: true,
            name: true,
            permissions: true,
          },
        },
      },
    });
    
    if (manager) {
      console.log(`   Name: ${manager.teamName}`);
      console.log(`   Email: ${manager.email}`);
      console.log(`   Role: ${manager.role}`);
      console.log(`   Role ID: ${manager.roleId}`);
      
      if (manager.customRole) {
        console.log(`   Custom Role Name: ${manager.customRole.name}`);
        console.log(`   Custom Role Permissions:`, JSON.stringify(manager.customRole.permissions, null, 4));
      }
    }
    
    // Test permission scenarios
    console.log('\n\n🧪 Permission Test Scenarios:');
    
    if (manager?.customRole?.permissions) {
      const permissions = manager.customRole.permissions as any;
      
      const testCases = [
        { module: 'team', action: 'add' },
        { module: 'teams', action: 'add' },
        { module: 'organization', action: 'add' },
        { module: 'project', action: 'add' },
        { module: 'team', action: 'view' },
        { module: 'team', action: 'edit' },
        { module: 'team', action: 'delete' },
      ];
      
      testCases.forEach(test => {
        const modulePerms = permissions[test.module];
        let hasPermission = false;
        
        if (Array.isArray(modulePerms)) {
          hasPermission = modulePerms.includes(test.action);
        } else if (typeof modulePerms === 'object' && modulePerms) {
          // Object format mapping
          const actionMap: any = {
            'add': 'write',
            'create': 'write',
            'edit': 'write',
            'view': 'read',
            'delete': 'delete'
          };
          const mappedAction = actionMap[test.action] || test.action;
          hasPermission = !!modulePerms[mappedAction];
        }
        
        console.log(`   ${test.module}.${test.action}: ${hasPermission ? '✅' : '❌'}`);
      });
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

debugFullPermissions();