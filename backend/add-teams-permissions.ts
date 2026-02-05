import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function addTeamsPermissions() {
  try {
    console.log('🔧 Adding Teams (plural) Permissions...\n');
    
    // Update Manager role permissions to include "teams" (plural) as well as "team" (singular)
    const currentRole = await prisma.role.findUnique({
      where: { name: 'Manager' }
    });

    if (!currentRole) {
      console.log('❌ Manager role not found');
      return;
    }

    const currentPermissions = currentRole.permissions as any;
    
    const updatedPermissions = {
      ...currentPermissions,
      "teams": [  // Adding plural version
        "add",
        "create",
        "edit", 
        "copy",
        "delete",
        "bulk",
        "upload", 
        "download",
        "view"
      ]
    };

    console.log('📝 Adding teams permissions to Manager role...');

    // Update both the base role and find custom role
    await prisma.role.update({
      where: { name: 'Manager' },
      data: {
        permissions: updatedPermissions
      }
    });

    // Also update any custom role instances
    const customRoles = await prisma.role.findMany({
      where: {
        name: 'Manager',
      }
    });

    for (const role of customRoles) {
      await prisma.role.update({
        where: { id: role.id },
        data: {
          permissions: updatedPermissions
        }
      });
    }

    console.log('✅ Updated Manager role with both team and teams permissions');
    console.log('\n🎉 Manager should now have access to teams module with add buttons!');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

addTeamsPermissions();