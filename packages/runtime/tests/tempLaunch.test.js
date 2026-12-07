// 一次性 launch-method 覆盖（LaunchRequest.launchMethod，attic-cli --launch-method）：
// 高仿/克隆件取证面——零网络零落盘、方法从参数来非探测来、下游派生链全复用。
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { AtticRuntime } = require('../dist/index.js');
const { buildJarBuffer } = require('./zipFixture.js');

function tempRuntime(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'attic-tl-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const rt = new AtticRuntime({ rootDir: dir, fetchImpl: () => Promise.reject(new Error('no-net')) });
  rt.addAccount('Steve_9');
  return { rt, dir };
}

function putJar(dir, id, classNames) {
  fs.mkdirSync(path.join(dir, 'versions'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'versions', `${id}.jar`), buildJarBuffer(classNames));
}

const baseReq = (versionId, extra) => ({ versionId, javaPath: 'C:/fake/java.exe', ...extra });

test('launchMethod 合成：零网络零落盘，主类走 launch-method 表', async (t) => {
  const { rt, dir } = tempRuntime(t);
  putJar(dir, 'a1.0.1-clone', ['net.minecraft.client.Minecraft']);
  const config = await rt.dryRunLaunch(baseReq('a1.0.1-clone', { launchMethod: 'indev' }));
  assert.equal(config.mainClass, 'net.minecraft.client.Minecraft');
  // 无痕：.info 不落盘（fetchImpl=no-net 在场 = 任何网络触碰都会先炸）
  assert.equal(fs.existsSync(path.join(dir, 'versions', 'jsons', 'a1.0.1-clone.info')), false);
});

test('launchMethod 下游复用：indev 探测链照常（仅 MinecraftApplet 形态 → AppletLauncher）', async (t) => {
  const { rt, dir } = tempRuntime(t);
  putJar(dir, 'inf-clone', ['net.minecraft.client.MinecraftApplet']);
  const config = await rt.dryRunLaunch(baseReq('inf-clone', { launchMethod: 'indev' }));
  assert.equal(config.mainClass, 'uk.betacraft.legacyfix.applet.AppletLauncher');
});

test('launchMethod 表外值：可见失败（无法确定主类），不静默兜底', async (t) => {
  const { rt, dir } = tempRuntime(t);
  putJar(dir, 'weird-clone', ['net.minecraft.client.Minecraft']);
  await assert.rejects(() => rt.dryRunLaunch(baseReq('weird-clone', { launchMethod: 'beta' })), /无法确定主类/);
});

test('launchMethod 前置校验：jar 缺失显式报错（不触发下载）、空值报错', async (t) => {
  const { rt } = tempRuntime(t);
  await assert.rejects(() => rt.dryRunLaunch(baseReq('no-jar', { launchMethod: 'indev' })), /已在位/);
  await assert.rejects(() => rt.dryRunLaunch(baseReq('no-jar', { launchMethod: '  ' })), /为空/);
});
