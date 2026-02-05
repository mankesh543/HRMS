import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function fixManagerPermissionsCompletely() {
  try {
    console.log('🔧 Fixing Manager Permissions Completely...\n');
    
    const managerId = '5724cd0e-b741-4278-8184-45cd6c1236a8';
    
    // Correct Manager permissions with "add" included
    const correctPermissions = {
      "team": [
        "add",        // ← This is what's missing!
        "create",
        "view",
        "edit", 
        "copy",
        "delete",
        "bulk",
        "upload",
        "download"
      ],
      "teams": [      // Adding plural version too
        "add",        
        "create",
        "view",
        "edit",
        "copy", 
        "delete",
        "bulk",
        "upload",
        "download"
      ],
      "project": [
        "add",        
        "create",
        "view",
        "edit",
        "copy",
        "delete", 
        "bulk",
        "upload",
        "download"
      ],
      "organization": [
        "add",        
        "create",
        "view",
        "edit",
        "copy",
        "delete",
        "bulk", 
        "upload",
        "download"
      ]
    };

    console.log('📝 Updating Manager role with correct permissions...');
    
    // Update the specific Manager role
    await prisma.role.update({
      where: { id: managerId },
      data: {
        permissions: correctPermissions
      }
    });

    console.log('✅ Manager role updated successfully!');
    
    // Verify the update
    const updatedRole = await prisma.role.findUnique({
      where: { id: managerId }
    });
    
    console.log('\n📋 Updated Manager Permissions:');
    console.log(JSON.stringify(updatedRole?.permissions, null, 2));
    
    // Test the key permissions
    const permissions = updatedRole?.permissions as any;
    if (permissions) {
      console.log('\n🧪 Verification Tests:');
      console.log(`   team.add: ${permissions.team?.includes('add') ? '✅' : '❌'}`);
      console.log(`   teams.add: ${permissions.teams?.includes('add') ? '✅' : '❌'}`);
      console.log(`   organization.add: ${permissions.organization?.includes('add') ? '✅' : '❌'}`);
      console.log(`   project.add: ${permissions.project?.includes('add') ? '✅' : '❌'}`);
    }
    
    console.log('\n🎉 Manager should now be able to use ALL Add buttons!');
    console.log('💡 Please refresh the frontend or re-login to see the changes.');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

fixManagerPermissionsCompletely();