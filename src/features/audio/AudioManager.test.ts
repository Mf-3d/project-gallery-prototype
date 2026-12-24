import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AudioManager } from "./AudioManager";

const mockSuccessfulAudioFetch = () => {
  const fetchMock = vi.fn(async () => ({
    ok: true,
    arrayBuffer: async () => new ArrayBuffer(8),
  }));

  vi.stubGlobal("fetch", fetchMock);

  return fetchMock;
};

const createGainMock = () => ({
  gain: {
    value: 1,
    cancelScheduledValues: vi.fn(),
    setValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
  },
  connect: vi.fn(),
});

const eventListeners = new Map<string, EventListener>();

class AudioContextMock {
  static instance: AudioContextMock;

  readonly gainNodes: ReturnType<typeof createGainMock>[] = [];

  constructor() {
    AudioContextMock.instance = this;
  }

  createGain = vi.fn(() => {
    const gainNode = createGainMock();
    this.gainNodes.push(gainNode);
    return gainNode;
  });

  destination = {};
  currentTime = 0;
  state = "suspended";

  resume = vi.fn();
  suspend = vi.fn();
  decodeAudioData = vi.fn(async () => ({}) as AudioBuffer);
  createBufferSource = vi.fn(() => ({
    buffer: null as AudioBuffer | null,
    loop: false,
    connect: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
    addEventListener: vi.fn((type: string, listener: EventListener) => {
      eventListeners.set(type, listener);
    }),
    disconnect: vi.fn(),
  }));
}

let audioManager: AudioManager;
let audioContext: AudioContextMock;

describe("AudioManager", () => {
  beforeEach(() => {
    vi.stubGlobal("AudioContext", AudioContextMock);

    audioManager = new AudioManager();
    audioContext = AudioContextMock.instance;
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  describe("setVolume()", () => {
    it("masterの音量を設定できる", () => {
      audioManager.setVolume("master", 0.5);

      expect(audioContext.gainNodes[0].gain.value).toBe(0.5);
    });

    it("BGMの音量を設定できる", () => {
      audioManager.setVolume("bgm", 0.3);
      expect(audioContext.gainNodes[1].gain.value).toBe(0.3);
    });

    it("SEの音量を設定できる", () => {
      audioManager.setVolume("se", 0.8);
      expect(audioContext.gainNodes[2].gain.value).toBe(0.8);
    });

    it("音量を0〜1の範囲に制限できる", () => {
      audioManager.setVolume("master", 1.5);
      expect(audioContext.gainNodes[0].gain.value).toBe(1);

      audioManager.setVolume("master", -0.5);
      expect(audioContext.gainNodes[0].gain.value).toBe(0);
    });

    it("複数チャンネルの音量をまとめて設定できる", () => {
      audioManager.setVolumes({
        master: 0.4,
        bgm: 0.5,
        se: 0.6,
      });

      expect(audioContext.gainNodes[0].gain.value).toBe(0.4);
      expect(audioContext.gainNodes[1].gain.value).toBe(0.5);
      expect(audioContext.gainNodes[2].gain.value).toBe(0.6);
    });
  });

  describe("resume()", () => {
    it("AudioContextがsuspendedのときresumeできる", async () => {
      audioContext.state = "suspended";

      await audioManager.resume();

      expect(audioContext.resume).toHaveBeenCalledOnce();
    });
  });

  describe("suspend()", () => {
    it("AudioContextがrunningのときsuspendできる", async () => {
      audioContext.state = "running";

      await audioManager.suspend();

      expect(audioContext.suspend).toHaveBeenCalledOnce();
    });

    it("AudioContextがsuspendedのときsuspendしない", async () => {
      audioContext.state = "suspended";

      await audioManager.suspend();

      expect(audioContext.suspend).not.toHaveBeenCalled();
    });
  });

  describe("loadSound()", () => {
    it("音声ファイルを読み込める", async () => {
      mockSuccessfulAudioFetch();

      await audioManager.loadSound("test", "/audio/test.mp3");

      expect(fetch).toHaveBeenCalledOnce();
      expect(audioContext.decodeAudioData).toHaveBeenCalledOnce();
      expect(audioManager.hasSound("test")).toBe(true);
    });

    it("読み込み済みの音声を再取得しない", async () => {
      const fetchMock = vi.fn(async () => ({
        ok: true,
        arrayBuffer: vi.fn(async () => new ArrayBuffer(8)),
      }));

      vi.stubGlobal("fetch", fetchMock);

      await audioManager.loadSound("test", "/audio/test.mp3");
      await audioManager.loadSound("test", "/audio/test.mp3");

      expect(fetchMock).toHaveBeenCalledOnce();
    });

    it("同時に読み込まれた音声の重複取得を防ぐ", async () => {
      let resolveFetch!: (value: { ok: boolean; arrayBuffer: () => Promise<ArrayBuffer> }) => void;

      const fetchMock = vi.fn(
        () =>
          new Promise<{
            ok: boolean;
            arrayBuffer: () => Promise<ArrayBuffer>;
          }>((resolve) => {
            resolveFetch = resolve;
          })
      );

      vi.stubGlobal("fetch", fetchMock);

      const firstLoad = audioManager.loadSound("test", "/audio/test.mp3");
      const secondLoad = audioManager.loadSound("test", "/audio/test.mp3");

      expect(fetchMock).toHaveBeenCalledOnce();

      resolveFetch({
        ok: true,
        arrayBuffer: async () => new ArrayBuffer(8),
      });

      await Promise.all([firstLoad, secondLoad]);

      expect(audioManager.hasSound("test")).toBe(true);
    });

    it("音声ファイルの取得に失敗したらエラーを投げる", async () => {
      vi.stubGlobal(
        "fetch",
        vi.fn(async () => ({
          ok: false,
          arrayBuffer: vi.fn(),
        }))
      );

      await expect(audioManager.loadSound("test", "/audio/test.mp3")).rejects.toThrow(
        "Failed to load audio: /audio/test.mp3"
      );

      expect(audioManager.hasSound("test")).toBe(false);
    });

    it("音声データのデコードに失敗したらエラーを投げる", async () => {
      vi.stubGlobal(
        "fetch",
        vi.fn(async () => ({
          ok: true,
          arrayBuffer: vi.fn(async () => new ArrayBuffer(8)),
        }))
      );

      const error = new Error("Decode failed");
      vi.spyOn(audioContext, "decodeAudioData").mockRejectedValue(error);

      await expect(audioManager.loadSound("test", "/audio/test.mp3")).rejects.toThrow(
        "Decode failed"
      );

      expect(audioManager.hasSound("test")).toBe(false);
    });

    it("読み込みに失敗した後、再試行できる", async () => {
      const fetchMock = vi
        .fn()
        .mockResolvedValueOnce({ ok: false })
        .mockResolvedValueOnce({
          ok: true,
          arrayBuffer: async () => new ArrayBuffer(8),
        });

      vi.stubGlobal("fetch", fetchMock);

      await expect(audioManager.loadSound("test", "/audio/test.mp3")).rejects.toThrow();

      await audioManager.loadSound("test", "/audio/test.mp3");

      expect(fetchMock).toHaveBeenCalledTimes(2);
      expect(audioManager.hasSound("test")).toBe(true);
    });
  });

  describe("playSound()", () => {
    it("読み込み済みの音声を再生できる", async () => {
      mockSuccessfulAudioFetch();

      await audioManager.loadSound("test", "/audio/test.mp3");

      audioManager.playSound("test", "se");

      expect(audioContext.createBufferSource).toHaveBeenCalledOnce();
    });

    it("SEチャンネルに接続して再生する", async () => {
      mockSuccessfulAudioFetch();

      await audioManager.loadSound("test", "/audio/test.mp3");

      audioManager.playSound("test", "se");

      const source = audioContext.createBufferSource.mock.results[0].value;

      expect(source.connect).toHaveBeenCalledWith(audioContext.gainNodes[2]);
      expect(source.start).toHaveBeenCalledOnce();
    });

    it("BGMチャンネルに接続して再生する", async () => {
      mockSuccessfulAudioFetch();

      await audioManager.loadSound("test", "/audio/test.mp3");

      audioManager.playSound("test", "bgm");

      const source = audioContext.createBufferSource.mock.results[0].value;

      expect(source.connect).toHaveBeenCalledWith(audioContext.gainNodes[1]);
      expect(source.start).toHaveBeenCalledOnce();
    });

    it("存在しない音声を再生しようとするとエラーを投げる", () => {
      expect(() => {
        audioManager.playSound("unknown", "se");
      }).toThrow("Audio not found: unknown");

      expect(audioContext.createBufferSource).not.toHaveBeenCalled();
    });
  });

  describe("hasSound()", () => {
    it("読み込み済みの音声ならtrueを返す", async () => {
      mockSuccessfulAudioFetch();

      await audioManager.loadSound("test", "/audio/test.mp3");

      expect(audioManager.hasSound("test")).toBe(true);
    });

    it("未読み込みの音声ならfalseを返す", () => {
      expect(audioManager.hasSound("unknown")).toBe(false);
    });
  });

  describe("playBgm()", () => {
    it("BGMを再生できる", async () => {
      mockSuccessfulAudioFetch();

      await audioManager.loadSound("test", "/audio/test.mp3");

      audioManager.playBgm("test");

      const source = audioContext.createBufferSource.mock.results[0].value;

      expect(source.buffer).not.toBeNull();
      expect(source.loop).toBe(false);
      expect(source.start).toHaveBeenCalledOnce();
      expect(source.connect).toHaveBeenCalledWith(audioContext.gainNodes[3]);
    });

    it("BGMを10秒かけてフェードインする", async () => {
      mockSuccessfulAudioFetch();

      await audioManager.loadSound("test", "/audio/test.mp3");

      audioManager.playBgm("test");

      const fadeGain = audioContext.gainNodes[3];

      expect(fadeGain.gain.setValueAtTime).toHaveBeenCalledWith(0, audioContext.currentTime);

      expect(fadeGain.gain.linearRampToValueAtTime).toHaveBeenCalledWith(
        1,
        audioContext.currentTime + 10
      );
    });

    it("新しいBGMを再生すると前のBGMを停止する", async () => {
      mockSuccessfulAudioFetch();

      await audioManager.loadSound("first", "/audio/first.mp3");
      await audioManager.loadSound("second", "/audio/second.mp3");

      audioManager.playBgm("first");

      const firstSource = audioContext.createBufferSource.mock.results[0].value;

      audioManager.playBgm("second");

      expect(firstSource.stop).toHaveBeenCalledOnce();
      expect(firstSource.disconnect).toHaveBeenCalledOnce();
    });

    it("BGM終了後に次の曲までのタイマーを設定する", async () => {
      vi.useFakeTimers();

      mockSuccessfulAudioFetch();

      await audioManager.loadSound("test", "/audio/test.mp3");

      audioManager.playBgm("test");

      const endedListener = eventListeners.get("ended");

      endedListener?.(new Event("ended"));

      expect(vi.getTimerCount()).toBe(1);

      vi.useRealTimers();
    });

    it("BGM終了から1.5秒後に次の曲へ進む", async () => {
      vi.useFakeTimers();

      mockSuccessfulAudioFetch();

      await audioManager.loadSound("test", "/audio/test.mp3");
      audioManager.playBgm("test");

      const endedListener = eventListeners.get("ended");

      const playNextBgmSpy = vi.spyOn(audioManager, "playNextBgm");

      endedListener?.(new Event("ended"));

      await vi.advanceTimersByTimeAsync(1499);
      expect(playNextBgmSpy).not.toHaveBeenCalled();

      await vi.advanceTimersByTimeAsync(1);
      expect(playNextBgmSpy).toHaveBeenCalledOnce();

      vi.useRealTimers();
    });
  });

  describe("playNextBgm()", () => {
    it("プレイリストが空なら次のBGMへ進まない", () => {
      const playBgmSpy = vi.spyOn(audioManager, "playBgm");

      audioManager.playNextBgm();

      expect(playBgmSpy).not.toHaveBeenCalled();
    });
  });

  describe("playPlaylist()", () => {
    it("プレイリストの最初の曲を再生する", async () => {
      mockSuccessfulAudioFetch();

      await audioManager.loadSound("first", "/audio/first.mp3");
      await audioManager.loadSound("second", "/audio/second.mp3");

      const playBgmSpy = vi.spyOn(audioManager, "playBgm");

      audioManager.playPlaylist(["first", "second"]);

      expect(playBgmSpy).toHaveBeenCalledWith("first");
    });

    it("空のプレイリストを再生しようとするとエラーを投げる", () => {
      expect(() => {
        audioManager.playPlaylist([]);
      }).toThrow("Playlist is empty");
    });

    it("プレイリストの次の曲を再生する", async () => {
      mockSuccessfulAudioFetch();

      await audioManager.loadSound("first", "/audio/first.mp3");
      await audioManager.loadSound("second", "/audio/second.mp3");

      const playBgmSpy = vi.spyOn(audioManager, "playBgm");

      audioManager.playPlaylist(["first", "second"]);
      audioManager.playNextBgm();

      expect(playBgmSpy).toHaveBeenLastCalledWith("second");
    });

    it("最後の曲の次は最初の曲に戻る", async () => {
      mockSuccessfulAudioFetch();

      await audioManager.loadSound("first", "/audio/first.mp3");
      await audioManager.loadSound("second", "/audio/second.mp3");

      const playBgmSpy = vi.spyOn(audioManager, "playBgm");

      audioManager.playPlaylist(["first", "second"]);
      audioManager.playNextBgm();
      audioManager.playNextBgm();

      expect(playBgmSpy).toHaveBeenLastCalledWith("first");
    });
  });

  describe("stopBgm()", () => {
    it("BGMを10秒かけてフェードアウトする", async () => {
      mockSuccessfulAudioFetch();

      await audioManager.loadSound("test", "/audio/test.mp3");
      audioManager.playBgm("test");

      audioManager.stopBgm();

      const fadeGain = audioContext.gainNodes[3];

      expect(fadeGain.gain.linearRampToValueAtTime).toHaveBeenLastCalledWith(
        0,
        audioContext.currentTime + 10
      );
    });

    it("10秒後にBGMを停止する", async () => {
      mockSuccessfulAudioFetch();

      await audioManager.loadSound("test", "/audio/test.mp3");
      audioManager.playBgm("test");

      const source = audioContext.createBufferSource.mock.results[0].value;

      audioManager.stopBgm();

      expect(source.stop).toHaveBeenCalledWith(audioContext.currentTime + 10);
    });

    it("BGM停止時にプレイリストをクリアする", async () => {
      mockSuccessfulAudioFetch();

      await audioManager.loadSound("first", "/audio/first.mp3");
      await audioManager.loadSound("second", "/audio/second.mp3");

      audioManager.playPlaylist(["first", "second"]);
      audioManager.stopBgm();

      const playBgmSpy = vi.spyOn(audioManager, "playBgm");

      audioManager.playNextBgm();

      expect(playBgmSpy).not.toHaveBeenCalled();
    });

    it("再生中のBGMがなくても安全に停止できる", () => {
      expect(() => {
        audioManager.stopBgm();
      }).not.toThrow();
    });

    it("BGM停止時にプレイリストタイマーを解除する", async () => {
      vi.useFakeTimers();

      mockSuccessfulAudioFetch();

      await audioManager.loadSound("first", "/audio/first.mp3");
      await audioManager.loadSound("second", "/audio/second.mp3");

      audioManager.playPlaylist(["first", "second"]);

      const endedListener = eventListeners.get("ended");

      endedListener?.(new Event("ended"));

      expect(vi.getTimerCount()).toBe(1);

      audioManager.stopBgm();

      expect(vi.getTimerCount()).toBe(0);

      vi.useRealTimers();
    });

    it("存在しないBGMを再生しようとするとエラーを投げる", () => {
      expect(() => {
        audioManager.playBgm("unknown");
      }).toThrow("Audio not found: unknown");

      expect(audioContext.createBufferSource).not.toHaveBeenCalled();
    });

    it("BGM終了時に再生元を切断する", async () => {
      mockSuccessfulAudioFetch();

      await audioManager.loadSound("test", "/audio/test.mp3");
      audioManager.playBgm("test");

      const source = audioContext.createBufferSource.mock.results[0].value;
      const endedListener = eventListeners.get("ended");

      endedListener?.(new Event("ended"));

      expect(source.disconnect).toHaveBeenCalledOnce();
    });

    it("停止後にendedイベントが発火しても次の曲へ進まない", async () => {
      mockSuccessfulAudioFetch();

      await audioManager.loadSound("first", "/audio/first.mp3");
      await audioManager.loadSound("second", "/audio/second.mp3");

      audioManager.playPlaylist(["first", "second"]);

      const endedListener = eventListeners.get("ended");

      const playNextBgmSpy = vi.spyOn(audioManager, "playNextBgm");

      audioManager.stopBgm();
      endedListener?.(new Event("ended"));

      expect(playNextBgmSpy).not.toHaveBeenCalled();
    });

    it("停止後にプレイリストを再生し直せる", async () => {
      mockSuccessfulAudioFetch();

      await audioManager.loadSound("first", "/audio/first.mp3");
      await audioManager.loadSound("second", "/audio/second.mp3");

      audioManager.playPlaylist(["first", "second"]);
      audioManager.stopBgm();

      const playBgmSpy = vi.spyOn(audioManager, "playBgm");

      audioManager.playPlaylist(["first", "second"]);

      expect(playBgmSpy).toHaveBeenLastCalledWith("first");
    });
  });
});
