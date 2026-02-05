import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function migratePermissionsToAddFormat() {
  try {
    console.log('🔄 Migrating permissions: "create" → "add"...\n');
    
    // Get all roles
    const roles = await prisma.role.findMany();
    
    for (const role of roles) {
      if (!role.permissions) continue;
      
      const permissions = role.permissions as Record<string, any>;
      let updated = false;
      const newPermissions: Record<string, any> = {};
      
      for (const [module, modulePerms] of Object.entries(permissions)) {
        if (Array.isArray(modulePerms)) {
          // Replace "create" with "add" if exists
          const newPerms = modulePerms.map((p: string) => {
            if (p === 'create') {
              updated = true;
              return 'add';
            }
            return p;
          });
          
          // Also ensure "add" is included if "create" was there
          if (!newPerms.includes('add') && modulePerms.includes('create')) {
            newPerms.unshift('add');
            updated = true;
          }
          
          newPermissions[module] = newPerms;
        } else {
          newPermissions[module] = modulePerms;
        }
      }
      
      if (updated) {
        await prisma.role.update({
          where: { id: role.id },
          data: { permissions: newPermissions }
        });
        console.log(`✅ Updated role: ${role.name}`);
        console.log(`   Permissions: ${JSON.stringify(newPermissions, null, 2)}`);
      }
    }
    
    console.log('\n🎉 Migration complete! All "create" permissions changed to "add"');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

migratePermissionsToAddFormat();