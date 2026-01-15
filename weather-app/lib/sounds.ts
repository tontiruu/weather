/**
 * Sound Manager
 * Web Audio API を使用したサウンドエフェクト管理
 *
 * 注意:
 * - iOS Safari対応のため、ユーザーインタラクション後に初期化
 * - デフォルトはOFF（ユーザーが有効化）
 */

class SoundManager {
  private audioContext: AudioContext | null = null;
  private enabled: boolean = false;
  private initialized: boolean = false;
  private rainNode: AudioBufferSourceNode | null = null;
  private rainGainNode: GainNode | null = null;
  private masterGainNode: GainNode | null = null;

  /**
   * AudioContext初期化（ユーザーインタラクション後に呼ぶ）
   */
  init(): boolean {
    console.log('[SoundManager] init() called, already initialized:', this.initialized);
    if (this.initialized) return true;

    try {
      // Safari対応
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) {
        console.warn('[SoundManager] Web Audio API not supported');
        return false;
      }

      this.audioContext = new AudioContextClass();
      console.log('[SoundManager] AudioContext created, state:', this.audioContext.state);

      // マスターゲイン
      this.masterGainNode = this.audioContext.createGain();
      this.masterGainNode.gain.value = 0.3; // 全体音量
      this.masterGainNode.connect(this.audioContext.destination);

      this.initialized = true;
      console.log('[SoundManager] init() complete!');
      return true;
    } catch (error) {
      console.error('[SoundManager] Failed to initialize AudioContext:', error);
      return false;
    }
  }

  /**
   * サウンド有効/無効を切り替え
   */
  setEnabled(enabled: boolean): void {
    this.enabled = enabled;

    // 無効化時は雨音を停止
    if (!enabled) {
      this.stopRain();
    }
  }

  /**
   * サウンドが有効かどうか
   */
  isEnabled(): boolean {
    return this.enabled;
  }

  /**
   * AudioContextを再開（ブラウザポリシー対応）
   */
  private async resumeContext(): Promise<boolean> {
    if (!this.audioContext) {
      console.log('[SoundManager] resumeContext: no audioContext');
      return false;
    }

    console.log('[SoundManager] resumeContext: current state =', this.audioContext.state);
    if (this.audioContext.state === 'suspended') {
      try {
        await this.audioContext.resume();
        console.log('[SoundManager] resumeContext: resumed! new state =', this.audioContext.state);
      } catch (error) {
        console.error('[SoundManager] Failed to resume AudioContext:', error);
        return false;
      }
    }
    return true;
  }

  /**
   * クリック音（短いビープ）
   * 周波数: 800Hz, 長さ: 50ms
   */
  async playClick(): Promise<void> {
    if (!this.enabled || !this.audioContext || !this.masterGainNode) return;
    if (!(await this.resumeContext())) return;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime);

    // エンベロープ（アタック→ディケイ）
    gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.3, this.audioContext.currentTime + 0.01);
    gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.05);

    oscillator.connect(gainNode);
    gainNode.connect(this.masterGainNode);

    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + 0.05);
  }

  /**
   * ホバー音（より高いビープ）
   * 周波数: 1200Hz, 長さ: 30ms
   */
  async playHover(): Promise<void> {
    if (!this.enabled || !this.audioContext || !this.masterGainNode) return;
    if (!(await this.resumeContext())) return;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(1200, this.audioContext.currentTime);

    // 短いエンベロープ
    gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.15, this.audioContext.currentTime + 0.005);
    gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.03);

    oscillator.connect(gainNode);
    gainNode.connect(this.masterGainNode);

    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + 0.03);
  }

  /**
   * 成功音（2音の上昇音）
   */
  async playSuccess(): Promise<void> {
    if (!this.enabled || !this.audioContext || !this.masterGainNode) return;
    if (!(await this.resumeContext())) return;

    // 1音目
    const osc1 = this.audioContext.createOscillator();
    const gain1 = this.audioContext.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(523.25, this.audioContext.currentTime); // C5
    gain1.gain.setValueAtTime(0, this.audioContext.currentTime);
    gain1.gain.linearRampToValueAtTime(0.3, this.audioContext.currentTime + 0.02);
    gain1.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.15);
    osc1.connect(gain1);
    gain1.connect(this.masterGainNode);
    osc1.start(this.audioContext.currentTime);
    osc1.stop(this.audioContext.currentTime + 0.15);

    // 2音目（少し遅れて高い音）
    const osc2 = this.audioContext.createOscillator();
    const gain2 = this.audioContext.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(659.25, this.audioContext.currentTime + 0.1); // E5
    gain2.gain.setValueAtTime(0, this.audioContext.currentTime + 0.1);
    gain2.gain.linearRampToValueAtTime(0.3, this.audioContext.currentTime + 0.12);
    gain2.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.3);
    osc2.connect(gain2);
    gain2.connect(this.masterGainNode);
    osc2.start(this.audioContext.currentTime + 0.1);
    osc2.stop(this.audioContext.currentTime + 0.3);
  }

  /**
   * エラー音（下降音）
   */
  async playError(): Promise<void> {
    if (!this.enabled || !this.audioContext || !this.masterGainNode) return;
    if (!(await this.resumeContext())) return;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.type = 'sawtooth';
    oscillator.frequency.setValueAtTime(400, this.audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(200, this.audioContext.currentTime + 0.2);

    gainNode.gain.setValueAtTime(0.2, this.audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.2);

    oscillator.connect(gainNode);
    gainNode.connect(this.masterGainNode);

    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + 0.2);
  }

  /**
   * 雨音を開始（ホワイトノイズベース）
   */
  async playRain(): Promise<void> {
    if (!this.enabled || !this.audioContext || !this.masterGainNode) return;
    if (this.rainNode) return; // すでに再生中
    if (!(await this.resumeContext())) return;

    // ホワイトノイズバッファ生成
    const bufferSize = this.audioContext.sampleRate * 2; // 2秒
    const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    // ノイズソース
    this.rainNode = this.audioContext.createBufferSource();
    this.rainNode.buffer = buffer;
    this.rainNode.loop = true;

    // フィルター（高周波を弱めて雨音らしく）
    const lowpassFilter = this.audioContext.createBiquadFilter();
    lowpassFilter.type = 'lowpass';
    lowpassFilter.frequency.value = 1000;

    const highpassFilter = this.audioContext.createBiquadFilter();
    highpassFilter.type = 'highpass';
    highpassFilter.frequency.value = 200;

    // ゲイン（音量調整）
    this.rainGainNode = this.audioContext.createGain();
    this.rainGainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
    this.rainGainNode.gain.linearRampToValueAtTime(0.15, this.audioContext.currentTime + 1); // フェードイン

    // 接続
    this.rainNode.connect(lowpassFilter);
    lowpassFilter.connect(highpassFilter);
    highpassFilter.connect(this.rainGainNode);
    this.rainGainNode.connect(this.masterGainNode);

    this.rainNode.start();
  }

  /**
   * 雨音を停止
   */
  stopRain(): void {
    if (this.rainNode && this.rainGainNode && this.audioContext) {
      // フェードアウト
      this.rainGainNode.gain.linearRampToValueAtTime(0, this.audioContext.currentTime + 0.5);

      // 0.5秒後に停止
      setTimeout(() => {
        if (this.rainNode) {
          try {
            this.rainNode.stop();
          } catch (e) {
            // すでに停止済みの場合
          }
          this.rainNode.disconnect();
          this.rainNode = null;
        }
        if (this.rainGainNode) {
          this.rainGainNode.disconnect();
          this.rainGainNode = null;
        }
      }, 500);
    }
  }

  /**
   * 雪音を開始（より静かなホワイトノイズ）
   */
  async playSnow(): Promise<void> {
    if (!this.enabled || !this.audioContext || !this.masterGainNode) return;
    if (this.rainNode) return; // 雨音と共通のノード使用
    if (!(await this.resumeContext())) return;

    // ホワイトノイズバッファ生成
    const bufferSize = this.audioContext.sampleRate * 2;
    const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    this.rainNode = this.audioContext.createBufferSource();
    this.rainNode.buffer = buffer;
    this.rainNode.loop = true;

    // より低いフィルター（雪はより静か）
    const lowpassFilter = this.audioContext.createBiquadFilter();
    lowpassFilter.type = 'lowpass';
    lowpassFilter.frequency.value = 500;

    this.rainGainNode = this.audioContext.createGain();
    this.rainGainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
    this.rainGainNode.gain.linearRampToValueAtTime(0.05, this.audioContext.currentTime + 2); // より静かに、ゆっくりフェードイン

    this.rainNode.connect(lowpassFilter);
    lowpassFilter.connect(this.rainGainNode);
    this.rainGainNode.connect(this.masterGainNode);

    this.rainNode.start();
  }

  /**
   * 風音を開始
   */
  async playWind(): Promise<void> {
    if (!this.enabled || !this.audioContext || !this.masterGainNode) return;
    if (this.rainNode) return;
    if (!(await this.resumeContext())) return;

    const bufferSize = this.audioContext.sampleRate * 2;
    const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    this.rainNode = this.audioContext.createBufferSource();
    this.rainNode.buffer = buffer;
    this.rainNode.loop = true;

    // バンドパスフィルター（風の音域）
    const bandpassFilter = this.audioContext.createBiquadFilter();
    bandpassFilter.type = 'bandpass';
    bandpassFilter.frequency.value = 300;
    bandpassFilter.Q.value = 0.5;

    // LFOで音量を変動させる（風のうねり）
    const lfo = this.audioContext.createOscillator();
    const lfoGain = this.audioContext.createGain();
    lfo.frequency.value = 0.2; // ゆっくり変動
    lfoGain.gain.value = 0.05;

    this.rainGainNode = this.audioContext.createGain();
    this.rainGainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
    this.rainGainNode.gain.linearRampToValueAtTime(0.1, this.audioContext.currentTime + 1);

    lfo.connect(lfoGain);
    lfoGain.connect(this.rainGainNode.gain);

    this.rainNode.connect(bandpassFilter);
    bandpassFilter.connect(this.rainGainNode);
    this.rainGainNode.connect(this.masterGainNode);

    this.rainNode.start();
    lfo.start();
  }

  /**
   * ローディングチャージ音（低音から高音へ上昇）
   * プログレスに連動して呼び出す
   */
  async playLoadingCharge(progress: number): Promise<void> {
    if (!this.enabled) {
      console.log('[SoundManager] playLoadingCharge: not enabled');
      return;
    }
    if (!this.audioContext || !this.masterGainNode) {
      console.log('[SoundManager] playLoadingCharge: no audioContext or masterGainNode');
      return;
    }
    if (!(await this.resumeContext())) {
      console.log('[SoundManager] playLoadingCharge: failed to resume context');
      return;
    }

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    // プログレスに応じて周波数上昇 (100Hz → 800Hz)
    const frequency = 100 + (progress / 100) * 700;
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);

    // 短い音
    gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.08, this.audioContext.currentTime + 0.02);
    gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.1);

    oscillator.connect(gainNode);
    gainNode.connect(this.masterGainNode);

    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + 0.1);
  }

  /**
   * ビープ音（プログレスマイルストーン用）
   * 25%, 50%, 75% などで呼び出す
   */
  async playLoadingBeep(): Promise<void> {
    console.log('[SoundManager] playLoadingBeep called, enabled:', this.enabled);
    if (!this.enabled || !this.audioContext || !this.masterGainNode) {
      console.log('[SoundManager] playLoadingBeep: early return (not ready)');
      return;
    }
    if (!(await this.resumeContext())) {
      console.log('[SoundManager] playLoadingBeep: failed to resume');
      return;
    }
    console.log('[SoundManager] playLoadingBeep: playing!');

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.type = 'square';
    oscillator.frequency.setValueAtTime(1000, this.audioContext.currentTime);

    // ピッという短い音
    gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.15, this.audioContext.currentTime + 0.01);
    gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.08);

    oscillator.connect(gainNode);
    gainNode.connect(this.masterGainNode);

    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + 0.08);
  }

  /**
   * 完了音（パワーアップ的なシャキーン！）
   * 複数のオシレーターで壮大な音を生成
   */
  async playLoadingComplete(): Promise<void> {
    console.log('[SoundManager] playLoadingComplete called, enabled:', this.enabled);
    if (!this.enabled || !this.audioContext || !this.masterGainNode) {
      console.log('[SoundManager] playLoadingComplete: early return (not ready)');
      return;
    }
    if (!(await this.resumeContext())) {
      console.log('[SoundManager] playLoadingComplete: failed to resume');
      return;
    }
    console.log('[SoundManager] playLoadingComplete: playing!');

    const currentTime = this.audioContext.currentTime;

    // メイン上昇音 (シャキーン)
    const osc1 = this.audioContext.createOscillator();
    const gain1 = this.audioContext.createGain();
    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(400, currentTime);
    osc1.frequency.exponentialRampToValueAtTime(1600, currentTime + 0.3);
    gain1.gain.setValueAtTime(0, currentTime);
    gain1.gain.linearRampToValueAtTime(0.2, currentTime + 0.05);
    gain1.gain.exponentialRampToValueAtTime(0.001, currentTime + 0.5);
    osc1.connect(gain1);
    gain1.connect(this.masterGainNode);
    osc1.start(currentTime);
    osc1.stop(currentTime + 0.5);

    // ハーモニクス (オクターブ上)
    const osc2 = this.audioContext.createOscillator();
    const gain2 = this.audioContext.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(800, currentTime);
    osc2.frequency.exponentialRampToValueAtTime(3200, currentTime + 0.3);
    gain2.gain.setValueAtTime(0, currentTime);
    gain2.gain.linearRampToValueAtTime(0.1, currentTime + 0.05);
    gain2.gain.exponentialRampToValueAtTime(0.001, currentTime + 0.4);
    osc2.connect(gain2);
    gain2.connect(this.masterGainNode);
    osc2.start(currentTime);
    osc2.stop(currentTime + 0.4);

    // スパークルエフェクト (高音のきらめき)
    const osc3 = this.audioContext.createOscillator();
    const gain3 = this.audioContext.createGain();
    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(2000, currentTime + 0.1);
    osc3.frequency.exponentialRampToValueAtTime(4000, currentTime + 0.2);
    gain3.gain.setValueAtTime(0, currentTime + 0.1);
    gain3.gain.linearRampToValueAtTime(0.08, currentTime + 0.12);
    gain3.gain.exponentialRampToValueAtTime(0.001, currentTime + 0.35);
    osc3.connect(gain3);
    gain3.connect(this.masterGainNode);
    osc3.start(currentTime + 0.1);
    osc3.stop(currentTime + 0.35);

    // リバーブ風の残響 (低音)
    const osc4 = this.audioContext.createOscillator();
    const gain4 = this.audioContext.createGain();
    osc4.type = 'sine';
    osc4.frequency.setValueAtTime(200, currentTime);
    gain4.gain.setValueAtTime(0, currentTime);
    gain4.gain.linearRampToValueAtTime(0.15, currentTime + 0.1);
    gain4.gain.exponentialRampToValueAtTime(0.001, currentTime + 0.8);
    osc4.connect(gain4);
    gain4.connect(this.masterGainNode);
    osc4.start(currentTime);
    osc4.stop(currentTime + 0.8);
  }

  /**
   * すべてのサウンドを停止
   */
  stopAll(): void {
    this.stopRain();
  }

  /**
   * クリーンアップ
   */
  dispose(): void {
    this.stopAll();
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
    this.initialized = false;
  }
}

// シングルトンインスタンス
export const soundManager = new SoundManager();

// 天気コードに応じた環境音を再生
export function playWeatherAmbient(weatherCode: string): void {
  soundManager.stopRain(); // 既存の環境音を停止

  switch (weatherCode) {
    case 'rainy':
    case 'stormy':
      soundManager.playRain();
      break;
    case 'snowy':
      soundManager.playSnow();
      break;
    case 'windy':
      soundManager.playWind();
      break;
    default:
      // その他の天気は環境音なし
      break;
  }
}
