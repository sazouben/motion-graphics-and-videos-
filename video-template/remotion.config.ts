import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
// Si Remotion n'arrive pas à télécharger son navigateur, indique un Chrome/Chromium local :
// Config.setBrowserExecutable("/chemin/vers/chrome");
if (process.env.REMOTION_CHROME) Config.setBrowserExecutable(process.env.REMOTION_CHROME);
