const { Client, GatewayIntentBits, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

// Configuración del bot
const CONFIG = {
  welcomeChannelId: '1449453994375123087', // Canal de bienvenida
  rulesChannelId: '1449466698477342740', // Canal de reglas
  mainColor: '#5865F2', // Color principal
  serverLogo: 'https://cdn.discordapp.com/attachments/1449475138553774264/1449505979929726976/static.png',
  serverBanner: 'https://cdn.discordapp.com/attachments/1449475138553774264/1449506905751027854/standard_7.gif'
};

// Evento cuando un miembro se une
client.on('guildMemberAdd', async (member) => {
  try {
    const welcomeChannel = member.guild.channels.cache.get(CONFIG.welcomeChannelId);
    
    if (!welcomeChannel) {
      console.log('Canal de bienvenida no encontrado');
      return;
    }

    // Embed de bienvenida profesional
    const welcomeEmbed = new EmbedBuilder()
      .setColor(CONFIG.mainColor)
      .setAuthor({ 
        name: `${member.guild.name}`, 
        iconURL: CONFIG.serverLogo 
      })
      .setTitle(`🎉 ¡Nuevo Miembro!`)
      .setDescription(`
        ╔═══════════════════════════╗
        
        ¡Bienvenido/a ${member}! 👋
        
        **Gracias por unirte a nuestra comunidad**
        
        📜 Lee las reglas en <#${CONFIG.rulesChannelId}>
        💬 ¡Preséntate y diviértete con nosotros!
        🎮 Disfruta de todo nuestro contenido
        
        ╚═══════════════════════════╝
        
        **Ahora somos ${member.guild.memberCount} miembros** 🎊
      `)
      .setThumbnail(member.user.displayAvatarURL({ dynamic: true, size: 256 }))
      .setImage(CONFIG.serverBanner)
      .addFields(
        { 
          name: '👤 Usuario', 
          value: `${member.user.tag}`, 
          inline: true 
        },
        { 
          name: '🆔 ID', 
          value: `${member.id}`, 
          inline: true 
        },
        { 
          name: '📅 Cuenta creada', 
          value: `<t:${Math.floor(member.user.createdTimestamp / 1000)}:R>`, 
          inline: true 
        }
      )
      .setFooter({ 
        text: `Miembro #${member.guild.memberCount}`, 
        iconURL: CONFIG.serverLogo 
      })
      .setTimestamp();

    // Enviar embed
    await welcomeChannel.send({ embeds: [welcomeEmbed] });

    // Mensaje directo al usuario (opcional)
    try {
      const dmEmbed = new EmbedBuilder()
        .setColor(CONFIG.mainColor)
        .setAuthor({ 
          name: `${member.guild.name}`, 
          iconURL: CONFIG.serverLogo 
        })
        .setTitle(`¡Bienvenido/a! 🎉`)
        .setDescription(`
          Hola **${member.user.username}**,
          
          Gracias por unirte a **${member.guild.name}**. 
          
          Aquí tienes algunos consejos para comenzar:
          
          ✅ Lee nuestras reglas
          ✅ Preséntate con la comunidad
          ✅ Respeta a todos los miembros
          ✅ ¡Diviértete y disfruta!
          
          Si tienes alguna pregunta, no dudes en contactar al staff.
          
          **¡Disfruta tu estadía!** 😊
        `)
        .setThumbnail(CONFIG.serverLogo)
        .setImage(CONFIG.serverBanner)
        .setTimestamp();

      await member.send({ embeds: [dmEmbed] });
      console.log(`✅ DM enviado a ${member.user.tag}`);
    } catch (error) {
      console.log(`❌ No se pudo enviar DM a ${member.user.tag} (tiene los DMs cerrados)`);
    }

    console.log(`✅ Mensaje de bienvenida enviado para ${member.user.tag}`);

  } catch (error) {
    console.error('Error en el evento de bienvenida:', error);
  }
});

// Evento cuando un miembro se va
client.on('guildMemberRemove', async (member) => {
  try {
    const welcomeChannel = member.guild.channels.cache.get(CONFIG.welcomeChannelId);
    
    if (!welcomeChannel) return;

    const goodbyeEmbed = new EmbedBuilder()
      .setColor('#ed4245')
      .setAuthor({ 
        name: `${member.guild.name}`, 
        iconURL: CONFIG.serverLogo 
      })
      .setTitle('👋 Un miembro se fue')
      .setDescription(`
        **${member.user.tag}** ha dejado el servidor
        
        Esperamos volver a verte pronto 💔
        
        Ahora somos **${member.guild.memberCount}** miembros
      `)
      .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
      .setFooter({ 
        text: `ID: ${member.id}`,
        iconURL: CONFIG.serverLogo 
      })
      .setTimestamp();

    await welcomeChannel.send({ embeds: [goodbyeEmbed] });
    console.log(`👋 ${member.user.tag} salió del servidor`);

  } catch (error) {
    console.error('Error en el evento de despedida:', error);
  }
});

// Comandos de administración
client.on('messageCreate', async (message) => {
  if (message.author.bot) return;
  
  // Comando: !testwelcome
  if (message.content === '!testwelcome') {
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return message.reply('❌ No tienes permisos de administrador.');
    }

    client.emit('guildMemberAdd', message.member);
    await message.reply('✅ Mensaje de bienvenida de prueba enviado.');
  }

  // Comando: !testgoodbye
  if (message.content === '!testgoodbye') {
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return message.reply('❌ No tienes permisos de administrador.');
    }

    client.emit('guildMemberRemove', message.member);
    await message.reply('✅ Mensaje de despedida de prueba enviado.');
  }

  // Comando: !botstats
  if (message.content === '!botstats') {
    const statsEmbed = new EmbedBuilder()
      .setColor(CONFIG.mainColor)
      .setTitle('📊 Estadísticas del Bot')
      .setThumbnail(client.user.displayAvatarURL())
      .addFields(
        { name: '🤖 Bot', value: client.user.tag, inline: true },
        { name: '🌐 Servidores', value: `${client.guilds.cache.size}`, inline: true },
        { name: '👥 Usuarios', value: `${client.users.cache.size}`, inline: true },
        { name: '📡 Ping', value: `${client.ws.ping}ms`, inline: true },
        { name: '⏱️ Uptime', value: `<t:${Math.floor((Date.now() - client.uptime) / 1000)}:R>`, inline: true },
        { name: '💾 Memoria', value: `${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2)} MB`, inline: true }
      )
      .setFooter({ text: 'Bot de Bienvenida', iconURL: CONFIG.serverLogo })
      .setTimestamp();

    await message.reply({ embeds: [statsEmbed] });
  }
});

// Evento cuando el bot está listo
client.once('ready', () => {
  console.log('╔═══════════════════════════════════════╗');
  console.log(`║  ✅ Bot conectado como ${client.user.tag}`);
  console.log(`║  📊 Servidores: ${client.guilds.cache.size}`);
  console.log(`║  👥 Usuarios: ${client.users.cache.size}`);
  console.log('╚═══════════════════════════════════════╝');
  
  // Establecer estado del bot
  client.user.setPresence({
    activities: [{ name: 'nuevos miembros | !testwelcome' }],
    status: 'online'
  });
});

// Manejo de errores
process.on('unhandledRejection', (error) => {
  console.error('❌ Error no manejado:', error);
});

process.on('uncaughtException', (error) => {
  console.error('❌ Excepción no capturada:', error);
});

// Iniciar el bot
client.login(process.env.DISCORD_TOKEN);