import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function fixManagerPermissions() {
  try {
    console.log('🔧 Fixing Manager Permissions...\n');
    
    // Find manager user
    const manager = await prisma.team.findUnique({
      where: { email: 'manager@investationteam.com' },
      include: {
        customRole: true,
      },
    });

    if (!manager) {
      console.log('❌ Manager not found');
      return;
    }

    console.log('👤 Current Manager Permissions:', JSON.stringify(manager.customRole?.permissions, null, 2));

    // Update Manager role permissions to include "add"
    const updatedPermissions = {
      "team": [
        "add",       // Adding this for add button
        "create",
        "edit", 
        "copy",
        "delete",
        "bulk",
        "upload", 
        "download",
        "view"
      ],
      "project": [
        "add",       // Adding this for add button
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
        "add",       // Adding this for add button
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

    // Update the custom role
    if (manager.customRole) {
      await prisma.role.update({
        where: { id: manager.customRole.id },
        data: {
          permissions: updatedPermissions
        }
      });
      console.log('✅ Updated Manager custom role permissions');
    } else {
      console.log('⚠️ No custom role found for manager');
    }

    // Also update the base Manager role in case it's used elsewhere
    await prisma.role.update({
      where: { name: 'Manager' },
      data: {
        permissions: updatedPermissions
      }
    });

    console.log('✅ Updated base Manager role permissions');
    console.log('\n🎉 Manager permissions fixed! Manager should now be able to use Add buttons.');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

fixManagerPermissions();