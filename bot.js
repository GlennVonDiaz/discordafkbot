const { Client, GatewayIntentBits } = require("discord.js");
require("dotenv").config();
const {
  joinVoiceChannel,
  createAudioPlayer,
  createAudioResource,
  AudioPlayerStatus,
} = require("@discordjs/voice");
const play = require("play-dl");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

const YT_URL = "https://www.youtube.com/watch?v=9U-fUUuOnbM";

client.on("ready", () => {
  console.log("Bot Online!");
});

async function createStream() {
  return await play.stream(YT_URL);
}

client.on("messageCreate", async (message) => {
  if (message.content === "!join") {
    const vc = message.member.voice.channel;
    if (!vc) return message.reply("Masuk voice dulu!");

    const connection = joinVoiceChannel({
      channelId: vc.id,
      guildId: message.guild.id,
      adapterCreator: message.guild.voiceAdapterCreator,
    });

    const player = createAudioPlayer();

    let stream = await createStream();
    let resource = createAudioResource(stream.stream, {
      inputType: stream.type,
    });

    player.play(resource);

    player.on(AudioPlayerStatus.Idle, async () => {
      let newStream = await createStream();
      let newResource = createAudioResource(newStream.stream, {
        inputType: newStream.type,
      });
      player.play(newResource);
    });

    connection.subscribe(player);
    message.reply("Streaming YouTube 24/7 dimulai!");
  }

  if (message.content === "!leave") {
    const connection = getVoiceConnection(message.guild.id);
    if (!connection) return message.reply("Bot tidak ada di voice!");

    connection.destroy();
    message.reply("Bot keluar dari voice channel.");
  }
});

client.login(process.env.TOKEN);
