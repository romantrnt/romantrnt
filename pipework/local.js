/*! Pipework 0.6.1 · independent ComfyUI frontend adaptation. GPL-3.0-only. See credits.txt and pipework-source.zip. */
(() => {
  // package.json
  var package_default = {
    name: "pipework",
    version: "0.6.1",
    private: true,
    license: "GPL-3.0-only",
    type: "module",
    scripts: {
      build: "node tools/build.mjs",
      start: "python3 tools/preview.py",
      test: "node tools/test-build.mjs && node tests/workflow.test.mjs && node tests/rig.test.mjs && node tests/routes.test.mjs && node tests/lessons.test.mjs && node tests/compute.test.mjs && node tests/frames.test.mjs && node tests/navigation.test.mjs",
      browser: "node tests/campaign.mjs"
    },
    devDependencies: {
      esbuild: "0.25.12",
      "playwright-core": "1.66.1"
    }
  };

  // src/about.js
  var about = {
    title: "Pipework",
    release: package_default.version,
    description: "Independent educational adaptation of ComfyUI Frontend 1.45.15. Jobs and model weights are emulated in this browser. Each lesson uses a prepared illustration. No model or server is required.",
    copyright: "ComfyUI Frontend \xA9 Comfy-Org and contributors. LiteGraph \xA9 2013 Javi Agenjo (MIT). Pipework \xA9 2026 Pipework contributors. Distributed without warranty.",
    links: [
      { label: "GPL-3.0-only", url: "./COPYING.txt", icon: "pi pi-file" },
      { label: "Credits and licenses", url: "./credits.txt", icon: "pi pi-users" },
      { label: "Source code", url: "./pipework-source.zip", icon: "pi pi-download" }
    ]
  };

  // src/boot.js
  function beginLoading(reference2, player) {
    const html = document.documentElement;
    html.toggleAttribute("data-pipework", !reference2);
    html.removeAttribute("data-pw-failed");
    const splash = () => document.getElementById("splash-loader");
    let fraction = 0, last = "", finished = false, failed = false, observer;
    const trace = [];
    const update = () => {
      if (!splash() || reference2 || finished) return;
      splash().setAttribute("aria-label", "Loading Pipework");
      const caption = splash().querySelector("output");
      caption.textContent = last + "  " + Math.round(100 * fraction) + "%";
      html.style.setProperty("--pw-loading-y", (250 - 329 * fraction).toFixed(2) + "px");
    };
    function stage(n, label3) {
      if (n <= fraction || finished || reference2) return;
      fraction = n;
      last = label3;
      trace.push({ label: label3, percent: Math.round(n * 100), ms: Math.round(performance.now()) });
      update();
    }
    function stop() {
      finished = true;
      observer?.disconnect();
      document.removeEventListener("readystatechange", update);
      window.removeEventListener("error", resourceError, true);
    }
    function failure() {
      if (finished || reference2) return;
      stop();
      failed = true;
      html.setAttribute("data-pw-failed", "");
      player?.failure?.();
    }
    function resourceError({ target }) {
      if (!(target instanceof HTMLScriptElement || target instanceof HTMLLinkElement)) return;
      const url = new URL(target.src || target.href, document.baseURI);
      if (url.origin !== location.origin) return;
      if (target.hasAttribute("data-pw-required") || target.rel === "stylesheet" && /\/assets\/GraphView-[\w-]+\.css$/.test(url.pathname)) failure();
    }
    if (!reference2) {
      stage(0.035, "Loading");
      if (window.PerformanceObserver) {
        const seen = /* @__PURE__ */ new Set();
        observer = new PerformanceObserver((entries) => {
          if (fraction >= 0.45) {
            observer.disconnect();
            return;
          }
          const deps = [...document.querySelectorAll("link[rel=modulepreload]")];
          if (!deps.length) return;
          for (const e of entries.getEntries()) if (deps.some((d) => d.href === e.name)) seen.add(e.name);
          if (seen.size) stage(0.05 + 0.39 * seen.size / deps.length, "Editor");
        });
        observer.observe({ type: "resource", buffered: true });
      }
      document.addEventListener("readystatechange", update);
      window.addEventListener("error", resourceError, true);
    }
    return {
      trace,
      stage,
      failure,
      get failed() {
        return failed;
      },
      nativeReady() {
        if (reference2) splash()?.remove();
        else stage(0.84, "Canvas");
      },
      complete() {
        if (finished || reference2) return;
        stage(1, "Ready");
        stop();
        const pane = splash();
        const reveal = () => {
          pane?.remove();
          html.setAttribute("data-pw-ready", "");
          player?.reveal?.();
        };
        if (!pane || matchMedia("(prefers-reduced-motion: reduce)").matches) {
          reveal();
          return;
        }
        pane.style.pointerEvents = "none";
        pane.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 135, easing: "ease-out", fill: "forwards" }).finished.then(reveal, reveal);
      }
    };
  }

  // src/storage.js
  var persistent;
  var tab;
  try {
    tab = window.sessionStorage;
  } catch {
  }
  var tabStore = () => tab;
  try {
    persistent = window.localStorage;
  } catch {
  }
  function dataStore(name) {
    const key = "pipework.v05." + name;
    return {
      read() {
        return persistent?.getItem(key);
      },
      write(value) {
        persistent.setItem(key, value);
      }
    };
  }
  var preferences = dataStore("preferences");
  function readPreferences() {
    try {
      const data = JSON.parse(preferences.read() || "{}");
      if (data && typeof data === "object" && !Array.isArray(data)) return data;
    } catch {
    }
    return {};
  }
  function savePreferences(change) {
    try {
      preferences.write(JSON.stringify({ ...readPreferences(), ...change }));
    } catch {
    }
  }
  function scratch() {
    const data = /* @__PURE__ */ new Map();
    const api = {
      get length() {
        return data.size;
      },
      key(i) {
        return [...data.keys()][i] ?? null;
      },
      getItem(key) {
        return data.get(String(key)) ?? null;
      },
      setItem(key, value) {
        data.set(String(key), String(value));
      },
      removeItem(key) {
        data.delete(String(key));
      },
      clear() {
        data.clear();
      }
    };
    return new Proxy({}, {
      get(target, key) {
        if (Object.hasOwn(api, key)) return api[key];
        if (data.has(key)) return data.get(key);
        return Reflect.get(target, key);
      },
      set(_, key, value) {
        api.setItem(key, value);
        return true;
      },
      deleteProperty(_, key) {
        api.removeItem(key);
        return true;
      },
      has(target, key) {
        return Object.hasOwn(api, key) || data.has(key) || Reflect.has(target, key);
      },
      ownKeys() {
        return [...data.keys()];
      },
      getOwnPropertyDescriptor(_, key) {
        if (data.has(key)) return { value: data.get(key), enumerable: true, configurable: true, writable: true };
      }
    });
  }
  function isolateEditor() {
    for (const name of ["localStorage", "sessionStorage"]) {
      Object.defineProperty(window, name, { value: scratch(), configurable: true, enumerable: true });
    }
  }

  // src/userdata.js
  var namespace = dataStore("files");
  var files = /* @__PURE__ */ new Map();
  try {
    const data = JSON.parse(namespace.read() || "[]");
    for (const [name, entry] of data) if (typeof name === "string" && typeof entry?.text === "string") files.set(name, entry);
  } catch {
  }
  var json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } });
  var info = (path, entry) => ({ path, modified: entry.modified, size: entry.size });
  function save(host) {
    try {
      namespace.write(JSON.stringify([...files]));
      return true;
    } catch {
      host.storageWarning?.();
      return false;
    }
  }
  async function fileApi(host, url, path, method, body) {
    const params = url.searchParams;
    if (path === "/userdata") {
      const folder = params.get("dir")?.replace(/\/+$/, "");
      const prefix = folder ? folder + "/" : "";
      return json([...files].filter(([key]) => key.startsWith(prefix)).map(([key, f]) => info(key.slice(prefix.length), f)));
    }
    let [source, dest] = path.slice("/userdata/".length).split("/move/");
    if (!source || source.length > 1024) return json({}, 400);
    const file = files.get(source);
    if (method === "GET") return file ? new Response(file.text, { headers: { "Content-Type": "application/json" } }) : json({}, 404);
    if (method === "DELETE") {
      files.delete(source);
      save(host);
      return new Response(null, { status: 204 });
    }
    if (method !== "POST") return json({}, 405);
    const pathOut = dest || source;
    if (files.has(pathOut) && params.get("overwrite") === "false") return json({}, 409);
    if (dest && !file) return json({}, 404);
    const text3 = dest ? file.text : body instanceof Blob ? await body.text() : String(body ?? "");
    const entry = { text: text3, modified: Date.now(), size: new TextEncoder().encode(text3).length };
    if (entry.size > 2048e3) {
      host.storageWarning?.();
      return json({}, 413);
    }
    if (dest) files.delete(source);
    files.set(pathOut, entry);
    save(host);
    return json(dest || params.get("full_info") === "true" ? info(pathOut, entry) : pathOut);
  }

  // vendor/upstream/nodeDefinitions.ts
  var baseNodeDefinitions = {
    KSampler: {
      input: {
        required: {
          model: ["MODEL", {}],
          seed: [
            "INT",
            {
              default: 0,
              min: 0,
              max: 4503599627370495,
              control_after_generate: true
            }
          ],
          steps: ["INT", { default: 20, min: 1, max: 1e4 }],
          cfg: ["FLOAT", { default: 8, min: 0, max: 100, step: 0.1 }],
          sampler_name: [["euler", "euler_ancestral", "heun", "dpm_2"], {}],
          scheduler: [["normal", "karras", "exponential", "simple"], {}],
          positive: ["CONDITIONING", {}],
          negative: ["CONDITIONING", {}],
          latent_image: ["LATENT", {}]
        },
        optional: {
          denoise: ["FLOAT", { default: 1, min: 0, max: 1, step: 0.01 }]
        }
      },
      output: ["LATENT"],
      output_is_list: [false],
      output_name: ["LATENT"],
      name: "KSampler",
      display_name: "KSampler",
      description: "Samples latents using the provided model and conditioning.",
      category: "sampling",
      output_node: false,
      python_module: "nodes",
      deprecated: false,
      experimental: false
    },
    CheckpointLoaderSimple: {
      input: {
        required: {
          ckpt_name: [
            ["v1-5-pruned.safetensors", "sd_xl_base_1.0.safetensors"],
            {}
          ]
        }
      },
      output: ["MODEL", "CLIP", "VAE"],
      output_is_list: [false, false, false],
      output_name: ["MODEL", "CLIP", "VAE"],
      name: "CheckpointLoaderSimple",
      display_name: "Load Checkpoint",
      description: "Loads a diffusion model checkpoint.",
      category: "loaders",
      output_node: false,
      python_module: "nodes",
      deprecated: false,
      experimental: false
    },
    CLIPTextEncode: {
      input: {
        required: {
          text: ["STRING", { multiline: true, dynamicPrompts: true }],
          clip: ["CLIP", {}]
        }
      },
      output: ["CONDITIONING"],
      output_is_list: [false],
      output_name: ["CONDITIONING"],
      name: "CLIPTextEncode",
      display_name: "CLIP Text Encode (Prompt)",
      description: "Encodes a text prompt using a CLIP model.",
      category: "conditioning",
      output_node: false,
      python_module: "nodes",
      deprecated: false,
      experimental: false
    },
    EmptyLatentImage: {
      input: {
        required: {
          width: ["INT", { default: 512, min: 16, max: 16384, step: 8 }],
          height: ["INT", { default: 512, min: 16, max: 16384, step: 8 }],
          batch_size: ["INT", { default: 1, min: 1, max: 4096 }]
        }
      },
      output: ["LATENT"],
      output_is_list: [false],
      output_name: ["LATENT"],
      name: "EmptyLatentImage",
      display_name: "Empty Latent Image",
      description: "Creates an empty latent image of the specified dimensions.",
      category: "latent",
      output_node: false,
      python_module: "nodes",
      deprecated: false,
      experimental: false
    },
    VAEDecode: {
      input: {
        required: {
          samples: ["LATENT", {}],
          vae: ["VAE", {}]
        }
      },
      output: ["IMAGE"],
      output_is_list: [false],
      output_name: ["IMAGE"],
      name: "VAEDecode",
      display_name: "VAE Decode",
      description: "Decodes latent images back into pixel space.",
      category: "latent",
      output_node: false,
      python_module: "nodes",
      deprecated: false,
      experimental: false
    },
    SaveImage: {
      input: {
        required: {
          images: ["IMAGE", {}],
          filename_prefix: ["STRING", { default: "ComfyUI" }]
        }
      },
      output: [],
      output_is_list: [],
      output_name: [],
      name: "SaveImage",
      display_name: "Save Image",
      description: "Saves images to the output directory.",
      category: "image",
      output_node: true,
      python_module: "nodes",
      deprecated: false,
      experimental: false
    }
  };
  function createMockNodeDefinitions(overrides) {
    const base = structuredClone(baseNodeDefinitions);
    return overrides ? { ...base, ...overrides } : base;
  }

  // src/levels.js
  var levels = [
    {
      name: "Beacon Point",
      art: "beacon",
      skill: "First run",
      kind: "text",
      min: 4,
      delay: 12,
      first: 5,
      interval: 8.5,
      wire: "IMAGE",
      edge: "VAEDecode",
      limit: 3,
      prompt: "a lighthouse on a rocky coast, sunset, ocean waves, pixel art",
      task: "Get the lighthouse to an image output. Follow the path from the sampler to the last node.",
      lesson: "The checkpoint supplies the weights for the denoiser (MODEL), the text encoder (CLIP) and the image codec (VAE). KSampler works in latent space. An image output needs pixels.",
      check: "Which node turns the sampled LATENT into an IMAGE?",
      answer: "VAE Decode. Connect the sampled latent to samples and a VAE to vae. Its IMAGE output can feed Save Image or Preview Image."
    },
    {
      name: "Polar Night",
      art: "aurora",
      skill: "Two conditions",
      kind: "conditioning",
      min: 12,
      delay: 11,
      first: 4.75,
      interval: 8,
      wire: "CONDITIONING",
      edge: "EmptyLatentImage",
      limit: 3,
      prompt: "northern lights, snowy pines, warm cabin by a lake, pixel art",
      task: "Keep the aurora prompt. Encode a separate negative prompt and run at least 12 steps.",
      lesson: "One CLIP can feed several text encoders. The sampler socket determines how it uses each result. Positive guides it toward the subject. Negative guides it away from unwanted features. An empty negative prompt is valid.",
      check: "What if both sockets receive the same encoding?",
      answer: "The guidance difference is zero, so raising CFG has no effect on that difference. Encode the negative prompt separately, even if it is empty."
    },
    {
      name: "Red Canyon",
      art: "canyon",
      skill: "Latents and VAE",
      kind: "decode",
      min: 12,
      delay: 10,
      first: 4.5,
      interval: 7.5,
      wire: "VAE",
      edge: "KSampler",
      limit: 3,
      prompt: "desert canyon, red sandstone, winding river, cacti, pixel art",
      task: "Restore the decoder. Make the starting width a multiple of eight.",
      lesson: "Here a 768 \xD7 512 image maps to a 96 \xD7 64 grid with four channels. Decode the sampled grid using the checkpoint VAE or a compatible separate VAE.",
      check: "Why do the input and output of KSampler both say LATENT?",
      answer: "The type describes the representation. An empty starting grid and a sampled scene share the same type. Decoding the empty grid skips the work that creates the scene."
    },
    {
      name: "Blue Hour",
      art: "harbor",
      skill: "Image to image",
      kind: "img",
      min: 10,
      delay: 12,
      first: 4.25,
      interval: 7,
      wire: "LATENT",
      edge: "VAEEncode",
      limit: 4,
      prompt: "fishing harbor in the blue hour, warm reflections on the sea, pixel art",
      task: "Turn the harbor sketch into a dusk scene. Keep the composition with denoise between 0.15 and 0.75.",
      lesson: "VAE Encode compresses the sketch into a latent. Sampling starts from that composition. Lower denoise keeps more of the sketch. At 1, the sampler can replace almost everything.",
      check: "Can the sampler see the sketch if latent_image still comes from Empty Latent Image?",
      answer: "No. Trace latent_image upstream. The path needs the sketch converted into a latent by an encoder."
    },
    {
      name: "Woodcut",
      art: "heron",
      skill: "LoRA weights",
      kind: "lora",
      min: 12,
      delay: 10,
      first: 4,
      interval: 6.5,
      wire: "CLIP",
      edge: "LoraLoader",
      limit: 4,
      prompt: "white heron in a reed marsh, Japanese woodblock print, limited colors",
      task: "Apply the woodcut style to the model and both text branches. Use nonzero weights for both adjustments.",
      lesson: "A checkpoint holds the base weights. A LoRA applies small weight updates. strength_model adjusts the denoiser and strength_clip adjusts the text encoder. A direct CLIP connection from the checkpoint bypasses the text update.",
      check: "What happens if KSampler takes MODEL directly from the checkpoint?",
      answer: "The denoiser uses the base weights. The prompts can still use the text update if both encoders take CLIP from Load LoRA."
    },
    {
      name: "Moon Window",
      art: "observatory",
      skill: "Masked inpainting",
      kind: "mask",
      min: 12,
      delay: 11,
      first: 3.75,
      interval: 6,
      wire: "MASK",
      edge: "VAEEncodeForInpaint",
      limit: 4,
      prompt: "full moon in a starry night above a mountain observatory, pixel art",
      task: "Restore the moon in the transparent window. Confine the noise to that area and preserve the rest of the scene.",
      lesson: "Load Image supplies pixels and a mask. In the supplied PNG, transparent pixels become white in the mask. VAE Encode (for Inpainting) can prepare both together. Another route combines VAE Encode and Set Latent Noise Mask.",
      check: "How can you tell which region will change?",
      answer: "Compare MASK with the latent before and after KSampler in the trace. White permits changes. A positive grow_mask_by expands the editable edge."
    },
    {
      name: "Steel Span",
      art: "bridge",
      skill: "ControlNet edges",
      kind: "control",
      min: 14,
      delay: 12,
      first: 3.5,
      interval: 5.5,
      wire: "CONTROL_NET",
      edge: "ControlNetApplyAdvanced",
      limit: 5,
      prompt: "red suspension bridge at dusk, lights on the shore, bold skyline, pixel art",
      task: "Keep the bridge shape. Guide both conditions with an edge map during part of the sampling pass.",
      lesson: "Canny extracts edges from an IMAGE. ControlNet uses those edges to guide the layout. Both outputs of Apply ControlNet have the same type. Match positive and negative to the corresponding sampler inputs.",
      check: "Can a prepared edge map replace Canny?",
      answer: "Yes. Feed bridge-edges.png directly into Apply ControlNet. It already encodes the contours as an IMAGE. A normal bridge image needs edge detection first."
    },
    {
      name: "Above the Clouds",
      art: "balloon",
      skill: "Two passes",
      kind: "upscale",
      min: 10,
      delay: 10,
      first: 3.25,
      interval: 5,
      wire: "LATENT",
      edge: "KSampler",
      limit: 5,
      prompt: "hot air balloon over mountain clouds, morning light, pixel art",
      task: "Establish the composition, then enlarge the latent at least 1.5\xD7 on both axes. Refine it in a second sampler with denoise up to 0.65.",
      lesson: "Upscale Latent changes the size of the grid. A second KSampler adds detail with moderate noise. Resizing pixels after decoding leaves the latent grid unchanged.",
      check: "What size should the second pass receive after scaling 512 \xD7 320 by 1.5?",
      answer: "768 \xD7 480 pixels. At eightfold compression the grid has 96 columns and 60 rows. For one image the latent shape is [1, 4, 60, 96]."
    },
    {
      name: "Last Train",
      art: "train",
      skill: "Build from memory",
      kind: "final",
      min: 16,
      delay: 10,
      first: 3,
      interval: 4.5,
      wire: "MODEL",
      edge: "LoraLoader",
      limit: 6,
      prompt: "night train on a viaduct, full moon, mountain valley, vintage rail poster",
      task: "Build a poster from the train sketch. Apply the rail poster LoRA to the model and both prompts. Use denoise from 0.15 to 0.75 and at least 16 steps.",
      lesson: "Follow three paths into KSampler. The checkpoint and LoRA supply the model weights. Text encoding supplies two conditions. The sketch supplies the starting latent. Decode the sampled result into pixels.",
      check: "What does each branch contribute?",
      answer: "Bypassing the LoRA on MODEL loses its denoiser update. A direct CLIP connection loses its text update. An empty latent discards the composition of the sketch."
    }
  ];
  var assets = {
    "harbor-sketch.png": { art: "harbor-sketch", kind: "img", width: 768, height: 512, name: "Harbor sketch" },
    "observatory-mask.png": { art: "observatory-mask", kind: "mask", width: 768, height: 512, mask: true, name: "Observatory window mask" },
    "bridge-study.png": { art: "bridge-study", kind: "control", width: 768, height: 512, name: "Bridge study" },
    "bridge-edges.png": { art: "bridge-edges", kind: "control", width: 768, height: 512, edges: true, name: "Bridge edge map" },
    "train-sketch.png": { art: "train-sketch", kind: "final", width: 768, height: 512, name: "Train poster sketch" }
  };
  var sourceFor = (i) => Object.keys(assets).find((name) => assets[name].kind === levels[i].kind) ?? Object.keys(assets)[0];
  var checkpoints = ["v1-5-pruned-emaonly-fp16.safetensors", "taiga_v2.safetensors", "mesa_v1.safetensors", "port_v1.safetensors", "press_v1.safetensors", "luna_v2.safetensors", "city_v1.safetensors", "cloud_v2.safetensors", "rail_v1.safetensors"];
  var styleFor = (i) => i === 8 ? "rail_poster.safetensors" : "woodcut.safetensors";

  // src/catalog.js
  var number = (value, min3, max3, step = 1) => ({ value, min: min3, max: max3, step });
  var list = (options) => ({ value: options[0], options });
  var text = (value, lines2 = 1) => ({ value, lines: lines2 });
  var methods = ["nearest-exact", "bilinear", "area", "bicubic", "bislerp"];
  var scaleFields = { upscale_method: list(methods), width: number(1152, 64, 4096, 8), height: number(768, 64, 4096, 8), crop: list(["disabled", "center"]) };
  var scaleByFields = { upscale_method: list(methods), scale_by: number(1.5, 0.1, 8, 0.01) };
  var defs = {
    CheckpointLoaderSimple: {
      name: "Load Checkpoint",
      pos: [0, 218],
      size: [285, 100],
      out: ["MODEL", "CLIP", "VAE"],
      fields: { ckpt_name: list(checkpoints) },
      help: "Load the base MODEL weights, CLIP text encoder and VAE image codec from a single checkpoint."
    },
    CLIPTextEncode: {
      name: "CLIP Text Encode",
      pos: [350, 62],
      size: [325, 157],
      in: { clip: "CLIP" },
      out: ["CONDITIONING"],
      fields: { text: text("", 3) },
      help: "Encode text as CONDITIONING. The sampler input determines whether it guides the positive or negative branch."
    },
    EmptyLatentImage: {
      name: "Empty Latent Image",
      pos: [350, 526],
      size: [305, 106],
      out: ["LATENT"],
      fields: { width: number(768, 64, 2048, 8), height: number(512, 64, 2048, 8), batch_size: number(1, 1, 8) },
      help: "Allocate a starting latent. Width and height must be multiples of eight."
    },
    KSampler: {
      name: "KSampler",
      pos: [748, 147],
      size: [308, 268],
      in: { model: "MODEL", positive: "CONDITIONING", negative: "CONDITIONING", latent_image: "LATENT" },
      out: ["LATENT"],
      fields: { seed: number(42719, 0, 4503599627370495), steps: number(20, 1, 100), cfg: number(7, 0, 30, 0.1), sampler_name: list(["euler", "euler_ancestral", "dpmpp_2m", "heun", "dpm_2"]), scheduler: list(["normal", "karras", "simple", "exponential"]), denoise: number(1, 0.01, 1, 0.01) },
      help: "Denoise a latent. The seed sets the initial noise, steps controls the iteration count and CFG adjusts text guidance. The output is still a LATENT."
    },
    VAEDecode: {
      name: "VAE Decode",
      pos: [1132, 149],
      size: [215, 54],
      in: { samples: "LATENT", vae: "VAE" },
      out: ["IMAGE"],
      help: "Use the VAE to decode a sampled LATENT into IMAGE pixels."
    },
    SaveImage: {
      name: "Save Image",
      pos: [1132, 305],
      size: [225, 183],
      in: { images: "IMAGE" },
      fields: { filename_prefix: text("Pipework") },
      sink: true,
      help: "Receive an IMAGE and name the result using filename_prefix."
    },
    PreviewImage: {
      name: "Preview Image",
      pos: [1132, 305],
      size: [225, 183],
      in: { images: "IMAGE" },
      sink: true,
      help: "Show the connected IMAGE in the graph and in the result viewer."
    },
    LoadImage: {
      name: "Load Image",
      pos: [10, 460],
      size: [294, 232],
      category: "image",
      out: ["IMAGE", "MASK"],
      fields: { image: list(Object.keys(assets)) },
      help: "Read a supplied scene as IMAGE. The PNG alpha channel provides a MASK."
    },
    LoadImageMask: {
      name: "Load Image (as Mask)",
      pos: [15, 720],
      size: [290, 112],
      category: "mask",
      out: ["MASK"],
      fields: { image: list(Object.keys(assets)), channel: list(["alpha", "red", "green", "blue"]) },
      help: "Read a mask from a channel. Here transparent alpha marks the editable area."
    },
    VAEEncode: {
      name: "VAE Encode",
      pos: [358, 532],
      size: [221, 66],
      category: "latent",
      in: { pixels: "IMAGE", vae: "VAE" },
      out: ["LATENT"],
      help: "Encode image pixels as a starting latent for image-to-image sampling."
    },
    VAEEncodeForInpaint: {
      name: "VAE Encode (for Inpainting)",
      pos: [354, 532],
      size: [266, 106],
      category: "latent/inpaint",
      in: { pixels: "IMAGE", vae: "VAE", mask: "MASK" },
      out: ["LATENT"],
      fields: { grow_mask_by: number(6, 0, 64) },
      help: "Prepare a latent with a noise mask. Increase grow_mask_by to extend the blend across the boundary."
    },
    SetLatentNoiseMask: {
      name: "Set Latent Noise Mask",
      pos: [667, 510],
      size: [246, 70],
      category: "latent/inpaint",
      in: { samples: "LATENT", mask: "MASK" },
      out: ["LATENT"],
      help: "Restrict changes in the latent to the white area of a mask before sampling."
    },
    VAELoader: {
      name: "Load VAE",
      pos: [18, 348],
      size: [265, 62],
      category: "loaders",
      out: ["VAE"],
      fields: { vae_name: list(["clear-vae.safetensors", "warm-vae.safetensors"]) },
      help: "Supply a separate compatible image codec for encoding or decoding."
    },
    LoraLoader: {
      name: "Load LoRA (Model and CLIP)",
      pos: [332, 200],
      size: [298, 132],
      category: "loaders",
      in: { model: "MODEL", clip: "CLIP" },
      out: ["MODEL", "CLIP"],
      fields: { lora_name: list(["woodcut.safetensors", "rail_poster.safetensors"]), strength_model: number(0.75, -2, 2, 0.01), strength_clip: number(0.8, -2, 2, 0.01) },
      help: "Apply independent updates to the MODEL and CLIP weights. A strength of zero disables the update for that branch."
    },
    ConditioningCombine: {
      name: "Conditioning (Combine)",
      pos: [662, 122],
      size: [246, 74],
      category: "conditioning",
      in: { conditioning_1: "CONDITIONING", conditioning_2: "CONDITIONING" },
      out: ["CONDITIONING"],
      help: "Join conditioning lists. You can describe the subject and lighting separately."
    },
    ConditioningAverage: {
      name: "ConditioningAverage",
      pos: [662, 122],
      size: [261, 98],
      category: "conditioning",
      in: { conditioning_to: "CONDITIONING", conditioning_from: "CONDITIONING" },
      out: ["CONDITIONING"],
      fields: { conditioning_to_strength: number(0.5, 0, 1, 0.01) },
      help: "Blend two encodings. A strength of 1 keeps conditioning_to and 0 keeps conditioning_from."
    },
    LatentUpscaleBy: {
      name: "Upscale Latent By",
      pos: [1120, 130],
      size: [245, 96],
      category: "latent",
      in: { samples: "LATENT" },
      out: ["LATENT"],
      fields: scaleByFields,
      help: "Resize a latent grid by a factor. A later sampling pass can add detail."
    },
    LatentUpscale: {
      name: "Upscale Latent",
      pos: [1120, 130],
      size: [245, 146],
      category: "latent",
      in: { samples: "LATENT" },
      out: ["LATENT"],
      fields: scaleFields,
      help: "Resize the grid to specific dimensions before the next pass. Use multiples of eight."
    },
    ImageScaleBy: {
      name: "Upscale Image By",
      pos: [1103, 295],
      size: [243, 96],
      category: "image/upscaling",
      in: { image: "IMAGE" },
      out: ["IMAGE"],
      fields: { ...scaleByFields, upscale_method: list(["nearest-exact", "bilinear", "area", "bicubic", "lanczos"]) },
      help: "Resize image pixels. This operation adds no sampling pass."
    },
    ControlNetLoader: {
      name: "Load ControlNet Model",
      pos: [332, 518],
      size: [276, 70],
      category: "loaders",
      out: ["CONTROL_NET"],
      fields: { control_net_name: list(["control_canny_v1.safetensors"]) },
      help: "Load spatial guidance weights. The sampler also needs a base MODEL."
    },
    Canny: {
      name: "Detect Edges (Canny)",
      pos: [337, 686],
      size: [270, 96],
      category: "image/preprocessors",
      in: { image: "IMAGE" },
      out: ["IMAGE"],
      fields: { low_threshold: number(0.3, 0.01, 0.99, 0.01), high_threshold: number(0.7, 0.01, 0.99, 0.01) },
      help: "Extract edges from an IMAGE. A low threshold finds candidates and a high threshold identifies strong edges."
    },
    ControlNetApplyAdvanced: {
      name: "Apply ControlNet",
      pos: [700, 260],
      size: [298, 212],
      category: "conditioning/controlnet",
      in: { positive: "CONDITIONING", negative: "CONDITIONING", control_net: "CONTROL_NET", image: "IMAGE", vae: "VAE" },
      optional: ["vae"],
      out: ["CONDITIONING", "CONDITIONING"],
      names: ["positive", "negative"],
      fields: { strength: number(0.85, 0, 10, 0.01), start_percent: number(0, 0, 1, 0.01), end_percent: number(1, 0, 1, 0.01) },
      help: "Guide both conditions with an edge map. The start and end fractions select a sampling interval from 0 to 1. The VAE is optional here."
    }
  };
  var values = (n) => n.widgets?.length ? Object.fromEntries(n.widgets.filter((w) => Object.hasOwn(defs[n.type]?.fields || {}, w.name)).map((w) => [w.name, w.value])) : n.properties || {};
  var defaults = (type) => Object.fromEntries(Object.entries(defs[type]?.fields || {}).map(([k, f]) => [k, f.value]));
  var labels = { MODEL: "Denoiser weights", CLIP: "Text encoder weights", VAE: "Image encoder and decoder", CONDITIONING: "Encoded conditions", LATENT: "Latent representation", IMAGE: "Image pixels", MASK: "Editable region", CONTROL_NET: "Spatial guidance weights" };

  // src/native-defs.js
  function widget(f) {
    if (f.options) return [[...f.options], {}];
    if (f.lines) return ["STRING", { default: f.value, ...f.lines > 1 ? { multiline: true, dynamicPrompts: true } : {} }];
    return [f.step < 1 ? "FLOAT" : "INT", { default: f.value, min: f.min, max: f.max, step: f.step }];
  }
  function definitions({ reference: reference2 = false } = {}) {
    const info3 = createMockNodeDefinitions();
    for (const [type, def] of Object.entries(defs)) {
      const required = {}, optional = {};
      for (const [name, kind] of Object.entries(def.in || {})) {
        const opt = def.optional?.includes(name);
        const obj = opt ? optional : required;
        obj[name] = [kind, {}];
      }
      const original = info3[type];
      for (const [key, f] of Object.entries(def.fields || {})) {
        if (original) {
          const group = original.input.required[key] ? "required" : "optional";
          const field = original.input[group]?.[key];
          if (key === "filename_prefix" && !reference2) field[1].default = f.value;
          if (f.options) original.input[group][key] = widget(f);
          else if (f.min != null) Object.assign(field[1], { min: f.min, max: f.max, step: f.step });
        } else required[key] = widget(f);
      }
      if (!original) info3[type] = {
        name: type,
        display_name: def.name,
        input: { required, ...def.optional ? { optional } : {} },
        output: def.out || [],
        output_name: def.names || def.out || [],
        output_is_list: (def.out || []).map(() => false),
        category: def.category || "image",
        output_node: !!def.sink,
        python_module: "nodes",
        deprecated: false,
        experimental: false
      };
      info3[type].description = def.help;
    }
    return info3;
  }

  // src/navigation.js
  function lessonIndex(params) {
    const values2 = params.getAll("level");
    return values2.length === 1 && /^[1-9]$/.test(values2[0]) ? Number(values2[0]) - 1 : 0;
  }
  function lessonQuery(index, embedded = false) {
    return embedded ? { level: String(index + 1), embed: "1" } : { level: String(index + 1) };
  }
  function cleanAddress(player) {
    const url = new URL(location.href);
    const query = player.start || player.embedded || url.searchParams.has("level") ? new URLSearchParams(lessonQuery(player.start, player.embedded)).toString() : "";
    if (url.hash || url.search.slice(1) !== query)
      history.replaceState(history.state, "", url.pathname + (query ? "?" + query : ""));
  }
  function drafts(storage, ticket) {
    const entries = /* @__PURE__ */ new Map();
    const key = "pipework.v05.visit." + ticket;
    function consume() {
      try {
        const data = storage?.getItem(key);
        if (!data) return;
        storage.removeItem(key);
        const list2 = JSON.parse(data);
        if (!Array.isArray(list2) || list2.length > 9) return;
        for (const saved of list2) {
          const i = saved?.index;
          const graph = saved?.graph;
          if (!Number.isInteger(i) || i < 0 || i > 8 || graph?.extra?.pipework?.index !== i) continue;
          if (!Array.isArray(graph.nodes) || !graph.nodes.every((n) => n?.id != null && typeof n.type === "string")) continue;
          if (!Array.isArray(graph.links) || !graph.links.every((l) => Array.isArray(l) && l.length >= 6)) continue;
          if (![saved.wear, saved.severed].every((a) => Array.isArray(a) && a.every(Array.isArray))) continue;
          entries.set(i, saved);
        }
      } catch {
      }
    }
    function save2() {
      if (!storage || !entries.size) return;
      const list2 = [...entries.values()];
      while (list2.length) {
        try {
          storage.setItem(key, JSON.stringify(list2));
          return;
        } catch {
          list2.shift();
        }
      }
    }
    return {
      consume,
      save: save2,
      get: (i) => entries.get(i),
      clear: (i) => entries.delete(i),
      put(row2) {
        entries.delete(row2.index);
        entries.set(row2.index, row2);
      }
    };
  }
  function visit(player, storage) {
    const embedded = !!player.embedded;
    const prior = history.state?.pwVisit;
    const ticket = !embedded && typeof prior === "string" && /^[a-f0-9]{32}$/.test(prior) ? prior : null;
    const id2 = embedded ? null : ticket ?? Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
    const book = drafts(embedded ? null : storage, id2);
    if (ticket) book.consume();
    const state = id2 ? { pwVisit: id2 } : {};
    return {
      book,
      connect(router, read, restore, checkpoint) {
        if (id2) {
          history.replaceState({ ...history.state, ...state }, "");
          window.addEventListener("pagehide", (e) => {
            if (e.persisted) return;
            checkpoint();
            book.save();
          });
        }
        router.afterEach((to, _from, failure) => {
          if (failure || embedded) return;
          const i = lessonIndex(new URLSearchParams(location.search));
          if (i !== read()) restore(i);
        });
      },
      async show(router, index, replace = false) {
        if (lessonIndex(new URLSearchParams(location.search)) === index) return;
        const go = embedded || replace ? "replace" : "push";
        await router[go]({ path: "/", query: lessonQuery(index, embedded), state });
      }
    };
  }
  function snapshot(index, recall, g, swarm, ds, width2, height2) {
    const graph = JSON.parse(JSON.stringify(g.serialize()));
    graph.extra ??= {};
    graph.extra.pipework = { index, recall };
    const wear = [];
    for (const item of [...g.nodes, ...g.links.values()]) {
      if (!(item.hp >= 0 && item.hp < 100)) continue;
      wear.push([
        item.scars ? "node" : "wire",
        item.id,
        item.hp,
        item.scars?.[0]?.x,
        Math.max(0, Math.min(5, swarm.clock - item.lastHit)) || 0,
        item.scars?.[0]?.side
      ]);
    }
    const severed = swarm.severed.map((s) => [s.node.id, s.slot, s.origin?.id, s.out, s.type]);
    return { index, graph, wear, severed, camera: { width: width2, height: height2, scale: ds.scale, offset: [...ds.offset] } };
  }
  function recover(row2, g, swarm, ds, width2, height2) {
    for (const [kind, id2, health, x2, age, side] of row2.wear ?? []) {
      const item = kind === "node" ? g.getNodeById(id2) : g.links.get(id2);
      if (!item || !Number.isFinite(health) || health < 0 || health >= 100 || !Number.isFinite(age)) continue;
      item.hp = health;
      item.lastHit = swarm.clock - age;
      if (kind === "node" && Number.isFinite(x2)) item.scars = [{ x: x2, side: side === "left" ? side : void 0, y: item.size[1], r: (100 - health) * 0.24 + 1 }];
    }
    for (const [id2, slot, src, out, type] of row2.severed ?? []) {
      const node = g.getNodeById(id2), origin = g.getNodeById(src);
      if (node && node.inputs?.[slot]?.type === type && node.inputs[slot].link == null)
        swarm.severed.push({ node, slot, origin, out, type });
    }
    const cam = row2.camera;
    if (!cam || ![cam.width, cam.height].every((n) => Number.isFinite(n) && n > 0) || !(cam.scale > 0 && cam.scale <= 10) || !Number.isFinite(cam.scale) || !Array.isArray(cam.offset) || cam.offset.length !== 2 || !cam.offset.every(Number.isFinite)) return false;
    ds.scale = cam.scale;
    ds.offset = [cam.offset[0] + (width2 - cam.width) / 2 / cam.scale, cam.offset[1] + (height2 - cam.height) / 2 / cam.scale];
    return true;
  }

  // src/embedding.js
  var channel = "pipework/player/1";
  function frameGate() {
    const wanted = /* @__PURE__ */ new Set();
    let running = true;
    function bind(pause, resume, immediate) {
      const loop = { pause, resume };
      function start() {
        wanted.add(loop);
        if (running) resume();
      }
      function stop() {
        wanted.delete(loop);
        pause();
      }
      if (immediate) start();
      return { pause: stop, resume: start };
    }
    function setRunning(value) {
      if (value === running) return;
      running = value;
      for (const loop of [...wanted]) {
        if (!wanted.has(loop)) continue;
        if (running) loop.resume();
        else loop.pause();
      }
    }
    return { bind, setRunning };
  }
  function embedding(search2) {
    const start = lessonIndex(search2);
    const frames = frameGate();
    if (search2.get("embed") !== "1" || parent === window) {
      return {
        start,
        frames,
        get parked() {
          return document.hidden;
        },
        connect(change2) {
          const sync = () => {
            change2(!document.hidden);
            frames.setRunning(!document.hidden);
          };
          document.addEventListener("visibilitychange", sync);
          if (document.hidden) sync();
        },
        syncStill() {
        }
      };
    }
    const html = document.documentElement;
    html.dataset.pwEmbedded = "true";
    const tell = (type, data) => parent.postMessage({ channel, type, ...data }, location.origin);
    let active = false, ready = false, selected = start, change, settle = 0, onTheme;
    function setActive(value) {
      if (value === active || !ready) return;
      cancelAnimationFrame(settle);
      active = value;
      html.toggleAttribute("data-pw-parked", !active);
      change(active);
      frames.setRunning(active);
    }
    function granted() {
      const frame2 = window.frameElement;
      return ready && frame2?.tabIndex === 0 && !frame2.inert;
    }
    window.addEventListener("message", (e) => {
      if (e.source !== parent || e.origin !== location.origin || e.data?.channel !== channel) return;
      if (e.data.type === "play" && !document.hidden && granted()) setActive(true);
      if (e.data.type === "park") setActive(false);
      if (e.data.type === "pipework:theme") onTheme?.(e.data);
    });
    function exit() {
      if (!active && !granted()) return false;
      setActive(false);
      window.frameElement?.dispatchEvent(new Event("pipework-exit"));
      return true;
    }
    window.addEventListener("keydown", (e) => {
      if (e.key !== "Escape" || !exit()) return;
      e.preventDefault();
      e.stopImmediatePropagation();
    }, true);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) exit();
    });
    return {
      start,
      embedded: true,
      frames,
      listenTheme(fn) {
        onTheme = fn;
      },
      requestTheme(mode) {
        if (ready && active) tell("pipework:theme-request", { mode });
      },
      get parked() {
        return !active;
      },
      syncStill() {
        if (!change || active) return;
        cancelAnimationFrame(settle);
        frames.setRunning(true);
        settle = requestAnimationFrame(() => {
          if (!active) frames.setRunning(false);
        });
      },
      level(index) {
        selected = index;
        if (ready) tell("level", { level: index + 1 });
      },
      connect(fn) {
        change = fn;
        html.setAttribute("data-pw-parked", "");
        change(false);
        frames.setRunning(false);
      },
      reveal() {
        ready = true;
        tell("ready", { level: selected + 1, dock: true, quiet: window.pipework?.swarm?.quiet === true });
      },
      failure: () => tell("error")
    };
  }

  // src/theme.js
  var isMode = (value) => value === "auto" || value === "light" || value === "dark";
  var validTheme = ({ mode, resolved }) => isMode(mode) && (resolved === "light" || resolved === "dark") && (mode === "auto" || mode === resolved);
  function themes(player, settings2) {
    const html = document.documentElement;
    const frame2 = player.embedded ? window.frameElement : null;
    const media = matchMedia("(prefers-color-scheme: dark)");
    const system = () => media.matches ? "dark" : "light";
    const stored = readPreferences().theme;
    let mode = isMode(stored) ? stored : "auto", resolved, manager, redraw, custom;
    const palette = "Comfy.ColorPalette";
    function display(scheme) {
      resolved = scheme;
      html.dataset.pwTheme = mode;
      html.dataset.pwScheme = scheme;
      if (frame2) frame2.dataset.pwScheme = scheme;
      const select = document.querySelector("#pw-theme");
      if (select) select.value = custom ? "custom" : mode;
      redraw?.();
    }
    function apply(next, scheme = next === "auto" ? system() : next) {
      if (!validTheme({ mode: next, resolved: scheme })) return;
      mode = next;
      custom = false;
      display(scheme);
      if (!manager) settings2[palette] = scheme;
      else if (manager.setting.get(palette) !== scheme) void manager.setting.set(palette, scheme);
    }
    function choose(next) {
      if (!isMode(next)) return;
      apply(next);
      savePreferences({ theme: mode });
      player.requestTheme?.(mode);
    }
    function receive(data) {
      if (!validTheme(data)) return;
      if (!custom && mode === data.mode && resolved === data.resolved) return;
      apply(data.mode, data.resolved);
    }
    const seed = { mode: frame2?.dataset.pwTheme, resolved: frame2?.dataset.pwResolved };
    if (validTheme(seed)) receive(seed);
    else apply(mode);
    player.listenTheme?.(receive);
    media.addEventListener("change", () => {
      if (!custom && mode === "auto" && resolved !== system()) apply(mode);
    });
    return {
      get mode() {
        return custom ? "custom" : mode;
      },
      get resolved() {
        return resolved;
      },
      choose,
      connect(mgr, refresh) {
        manager = mgr;
        redraw = refresh;
        const store = mgr._p._s.get("colorPalette");
        let observed = store.activePaletteId;
        store.$subscribe(() => {
          const id2 = store.activePaletteId;
          if (id2 === observed) return;
          observed = id2;
          if (id2 === "light" || id2 === "dark") {
            if (custom || id2 !== resolved) choose(id2);
            else refresh();
          } else {
            custom = true;
            display(store.completedActivePalette.light_theme ? "light" : "dark");
          }
        }, { flush: "sync", detached: true });
        apply(mode, resolved);
      },
      menu(items) {
        const systemItem = {
          key: "theme-auto",
          label: "System",
          parentPath: "theme",
          comfyCommand: { active: () => !custom && mode === "auto" },
          command: () => choose("auto")
        };
        return [systemItem, ...items.map((item) => {
          const id2 = item.key.slice(6);
          if (id2 !== "dark" && id2 !== "light") return item;
          return {
            ...item,
            label: id2 === "dark" ? "Dark" : "Light",
            command: () => choose(id2),
            comfyCommand: { active: () => !custom && mode === id2 }
          };
        })];
      }
    };
  }

  // src/wear.js
  var clamp = (v, min3, max3) => Math.max(min3, Math.min(v, max3));
  var salt = (id2, x2) => {
    const t = Math.sin((Number(id2) || 1) * 23.1 + x2 * 119.13) * 4719.231;
    return t - Math.floor(t);
  };
  var cavities = [
    [0, 11, 12],
    [-11, 13, 20],
    [10, 14, 23],
    [-3, 15, 37],
    [21, 14, 32],
    [-22, 14, 35]
  ];
  var lines = [[0, 10, 16], [10, 13, 25], [-4, 11, 30], [3, 15, 41], [19, 12, 36], [6, 14, 53]];
  function biteSite(n) {
    if (n.scars?.length) return n.scars[0];
    const field = n.widgets?.at(-1);
    if (Number.isFinite(field?.y) && field.element?.nodeName === "TEXTAREA")
      return { side: "left", x: field.y + (field.margin ?? 10) + 10 };
    if (Number.isFinite(field?.y) && field.name && !field.name.startsWith("$$")) {
      if (n.size[1] - field.y > 58) return { side: "left", x: field.y + 12 };
      return { x: Math.min(n.size[0] * 0.45, 31 + field.name.length * 3) };
    }
  }
  function offset(id2, i) {
    return cavities[i][0] * (salt(id2, 61) > 0.5 ? 1 : -1) * (0.87 + salt(id2, i) * 0.24);
  }
  var cache = /* @__PURE__ */ new WeakMap();
  function erosion(node, at2, side = node.scars?.[0]?.side) {
    const left = side === "left";
    const w = node.size[left ? 1 : 0], h = node.size[left ? 0 : 1];
    const anchor = clamp(at2 ?? node.scars?.[0]?.x ?? w * 0.56, 18, w - 18);
    const amount = clamp(100 - Math.round(node.hp ?? 100), 0, 100);
    const saved = cache.get(node);
    if (saved && saved.amount === amount && saved.w === w && saved.h === h && saved.anchor === anchor && saved.left === left) return saved;
    const id2 = node.id;
    const spans = [];
    for (let i = 0; i < cavities.length && amount > i * 18; i++) {
      const [, radius, depth] = (left ? lines : cavities)[i];
      const growth = clamp((amount - i * 18) / (i === 5 ? 10 : 18), 0, 1);
      const x2 = anchor + (left ? lines[i][0] : offset(id2, i)), r = radius * (0.89 + salt(id2, i + 76) * 0.26) * Math.sqrt(growth);
      const d = depth * growth * (0.93 + salt(id2, i + 29) * 0.14) * Math.min(1, h / 60);
      spans.push({ x: x2, r, depth: d }, { x: x2 + r * 0.7, r: r * 0.52, depth: d * 0.73 }, { x: x2 - r * 0.7, r: r * 0.57, depth: d * 0.63 });
    }
    const start = Math.max(10, Math.floor(anchor) - 50);
    const end = Math.min(w - 10, Math.ceil(anchor) + 50);
    const heights = [];
    for (let x2 = start; x2 <= end; x2++) {
      let cut = 0;
      for (const s of spans) {
        if (!s.r || Math.abs(x2 - s.x) >= s.r) continue;
        const u = (x2 - s.x) / s.r;
        cut = Math.max(cut, s.depth * Math.sqrt(1 - u * u));
      }
      const grain = (salt(id2, x2 + 100) - 0.5) * 2.1 + (salt(id2, Math.floor(x2 / 3) + 289) - 0.5) * 2.5;
      heights.push(clamp(cut + grain * Math.min(1, cut / 4), 0, h * 0.4));
    }
    const profile = { w, h, left, amount, anchor, start, heights, depth: (x2) => heights[Math.round(x2) - start] || 0 };
    cache.set(node, profile);
    return profile;
  }
  function bitePoint(node, edge, next = false, side) {
    const cut = erosion(node, edge, side);
    const i = next ? Math.min(5, Math.round(cut.amount / 18)) : 0;
    const x2 = clamp(cut.anchor + (cut.left ? lines[i][0] : offset(node.id, i)), 12, cut.w - 12);
    if (cut.left) return { x: node.pos[0] + cut.depth(x2) + 0.5, y: node.pos[1] + x2 };
    return { x: node.pos[0] + x2, y: node.pos[1] + cut.h - cut.depth(x2) - 0.5 };
  }
  function compile(cut, id2) {
    const { w, h, start, heights } = cut;
    const mask2 = new Path2D(), rim = new Path2D(), flakes = [];
    mask2.rect(-512, -512, w + 1024, h + 1024);
    let open = false;
    for (let i = 0; i < heights.length; i++) {
      const x2 = i + start, y2 = h - heights[i];
      if (heights[i] && !open) {
        mask2.moveTo(x2 - 1, h + 14);
        mask2.lineTo(x2 - 1, h);
        rim.moveTo(x2 - 1, h);
        open = true;
      }
      if (!open) continue;
      mask2.lineTo(x2, y2);
      rim.lineTo(x2, y2);
      if (!heights[i] || i === heights.length - 1) {
        mask2.lineTo(x2, h + 14);
        mask2.closePath();
        open = false;
      } else if (salt(id2, x2 + 79) > 0.45) {
        const size = salt(id2, x2 + 71);
        flakes.push([x2, y2, 0.9 + size * 2.7, salt(id2, x2 + 7) - 0.5]);
      }
    }
    cut.shape = { mask: mask2, rim, flakes };
    return cut.shape;
  }
  var clipped = /* @__PURE__ */ new WeakMap();
  function clipText(n, cut) {
    const previous = clipped.get(n);
    const field = cut && n.widgets?.find((w) => w.element?.nodeName === "TEXTAREA");
    const el2 = field?.element;
    if (previous && el2 !== previous.el) {
      previous.el.style.removeProperty("--pw-cut");
      clipped.delete(n);
    }
    if (!el2) return;
    const margin = field.margin ?? 10, top = field.y + margin;
    const bottom = field.y + field.computedHeight - margin;
    if (previous?.cut === cut && previous.el === el2 && previous.top === top && previous.bottom === bottom) return;
    const line = [];
    const x0 = margin, x1 = (field.width ?? n.size[0]) - margin;
    const first = cut.left ? top : x0, last = cut.left ? bottom : x1;
    const inset = cut.left ? x0 : n.size[1] - bottom;
    for (let u = Math.max(first, cut.start); u <= Math.min(last, cut.start + cut.heights.length - 1); u++) {
      const depth = cut.depth(u);
      const bite = Math.max(0, depth + 2 - inset);
      if (!bite && !cut.depth(u - 1) && !cut.depth(u + 1)) continue;
      const x2 = cut.left ? bite : u - x0, y2 = cut.left ? u - top : bottom - top - bite;
      line.push(x2.toFixed(1) + "px " + y2.toFixed(1) + "px");
    }
    if (!line.length) {
      clipText(n);
      return;
    }
    const points = cut.left ? ["100% 0", "100% 100%", "0 100%", ...line.reverse(), "0 0"] : ["0 0", "0 100%", ...line, "100% 100%", "100% 0"];
    el2.style.setProperty("--pw-cut", "polygon(" + points.join(",") + ")");
    clipped.set(n, { el: el2, cut, top, bottom });
  }
  function clipSurface(ctx, cut, id2, inset = 0) {
    const shape = cut.shape ?? compile(cut, id2);
    if (cut.left) ctx.transform(0, 1, -1, 0, cut.h + inset, 0);
    else if (inset) ctx.translate(0, -inset);
    ctx.clip(shape.mask, "evenodd");
    if (cut.left) ctx.transform(0, -1, 1, 0, 0, cut.h + inset);
    else if (inset) ctx.translate(0, inset);
    return shape;
  }
  function installWear(view, host) {
    host.clipPreview = (ctx, n) => {
      if (n.hp < 100 && !n.flags?.collapsed) clipSurface(ctx, erosion(n), n.id, 2);
    };
    const draw = view.drawNode;
    view.drawNode = function(n, ctx, ...args) {
      if (!(n.hp < 100) || n.flags?.collapsed) {
        if (clipped.has(n)) clipText(n);
        return draw.call(this, n, ctx, ...args);
      }
      const cut = erosion(n);
      ctx.save();
      try {
        const { rim, flakes } = clipSurface(ctx, cut, n.id);
        draw.call(this, n, ctx, ...args);
        clipText(n, cut);
        if (cut.left) ctx.transform(0, 1, -1, 0, cut.h, 0);
        ctx.shadowColor = "transparent";
        ctx.lineJoin = "round";
        ctx.strokeStyle = "#120e0c65";
        ctx.lineWidth = 7;
        ctx.stroke(rim);
        ctx.strokeStyle = "#533d2c";
        ctx.lineWidth = 4.4;
        ctx.stroke(rim);
        ctx.strokeStyle = "#c39864";
        ctx.lineWidth = 1.6;
        ctx.stroke(rim);
        for (const [x2, y2, length, slope] of flakes) {
          ctx.beginPath();
          ctx.moveTo(x2 - 1.6, y2 - 0.7);
          ctx.lineTo(x2 + slope * 5, y2 - length - 1.4);
          ctx.lineTo(x2 + 1.6, y2 - 0.7);
          ctx.fillStyle = slope < -0.19 ? "#18120fe0" : slope > 0.12 ? "#eed09f96" : "#886c50d0";
          ctx.fill();
          if (length > 3.32) {
            ctx.beginPath();
            ctx.moveTo(x2 + slope * 5, y2 - length);
            ctx.lineTo(x2 + slope * 10 + 1, y2 - length * 1.52);
            ctx.lineTo(x2 + slope * 13, y2 - length * 2);
            ctx.lineWidth = 0.85;
            ctx.strokeStyle = "#17120ea8";
            ctx.stroke();
          }
        }
      } finally {
        ctx.restore();
      }
    };
  }
  function filament(c, x2, y2, u, v, a, b, color, width2) {
    c.beginPath();
    c.moveTo(x2, y2);
    c.quadraticCurveTo(u, v, a, b);
    c.strokeStyle = color;
    c.lineWidth = width2;
    c.stroke();
  }
  var orientation = /* @__PURE__ */ new WeakMap();
  function cableAngle(c, l) {
    if (Number.isFinite(l._centreAngle)) return l._centreAngle;
    const [x2, y2] = l._pos, prev = orientation.get(l);
    if (prev && prev.x === x2 && prev.y === y2 && l.path === prev.path) return prev.angle;
    let angle = 0;
    if (l.path) {
      c.save();
      c.resetTransform();
      c.lineWidth = 2;
      for (let i = 0; i < 40; i++) {
        const a = i / 40 * Math.PI;
        if (c.isPointInStroke(l.path, x2 + Math.cos(a) * 10, y2 + Math.sin(a) * 10)) {
          angle = a;
          break;
        }
      }
      c.restore();
    }
    orientation.set(l, { x: x2, y: y2, path: l.path, angle });
    return angle;
  }
  function fray(c, l, color, clock, reduced) {
    const wear = (100 - l.hp) / 100;
    const reach2 = 4 + wear * 10;
    c.save();
    c.translate(...l._pos);
    c.rotate(cableAngle(c, l));
    c.lineCap = "round";
    const flash = reduced ? 0 : Math.max(0, 1 - (clock - l.lastHit) * 5);
    const spring = reduced ? 0 : Math.sin((clock - l.lastHit) * 37) * Math.exp(-10 * (clock - l.lastHit)) * 6;
    for (const s of [-1, 1]) {
      c.save();
      c.scale(s, s);
      filament(c, reach2 + 2, 0, reach2, 0, reach2 - 1, 0, "#1b1110", 6);
      filament(c, reach2 + 2, 0, reach2, -0.2, reach2 - 1, 0, color, 3.8);
      for (let i = 0; i < 4; i++) {
        const side = i % 2 ? -1 : 1, rough = salt(l.id, i + 20 * s);
        const length = reach2 * (0.52 + 0.42 * rough), k = (i + 1) * side * (1 + wear) * 1.4 + spring * side;
        filament(c, reach2, -0.4, reach2 - length * 0.67, k * 0.24, reach2 - length, k * (0.5 + rough * 0.94), "#22160e", 2.2);
        filament(c, reach2, -0.4, reach2 - length * 0.67, k * 0.24, reach2 - length, k * (0.5 + rough * 0.94), i === 2 ? color : i === 3 ? "#bd7136" : "#f3c683", 1.1);
      }
      c.restore();
    }
    filament(c, -reach2, 0, 0, 2 + spring, reach2, 0, "#432518", 3);
    filament(c, -reach2, 0, 0, 2 + spring, reach2, 0, flash > 0.3 ? "#ffe9b6" : "#cd9458", 1.4);
    c.restore();
  }
  function tornEnd(c, point, sign, color) {
    c.save();
    c.translate(...point);
    c.scale(sign, 1);
    c.lineCap = "round";
    filament(c, 5, 0, 12, 0, 18, 2, "#171313", 5.2);
    filament(c, 5, 0, 12, 0, 18, 2, color, 3);
    filament(c, 18, 2, 22, 4, 26, 0.1, "#e1a15e", 1.25);
    filament(c, 18, 2, 23, 2, 25, 7, "#ad7547", 1.3);
    filament(c, 18, 1, 20, -2, 24, -2, "#e6c6a9", 1);
    c.restore();
  }
  function recovery(c, item, time, reduced, scale) {
    const t = clamp((time - item.at) / 1.35, 0, 1);
    c.save();
    c.globalAlpha = 1 - t * t;
    const point = item.node.getInputPos(item.slot);
    c.translate(...point);
    c.lineWidth = 2 / scale;
    c.strokeStyle = "#93e5b6";
    c.beginPath();
    c.arc(0, 0, (reduced ? 9 : 7 + 12 * t) / scale, 0, Math.PI * 2);
    c.stroke();
    c.restore();
  }
  var covered = (x2, y2, w, h, panels2) => panels2.some(([l, t, r, b]) => x2 + w > l && x2 - w < r && y2 + h > t && y2 - h < b);
  function nodeBadge(n, size, view, panels2) {
    const [x2, y2] = n.pos;
    const right = x2 + (n.flags.collapsed ? n._collapsed_width ?? 80 : n.size[0]);
    const bottom = y2 + (n.flags.collapsed ? 0 : n.size[1]);
    const w = 27 * size, h = 13 * size, title = x2 + 34 + String(n.title).length * 7;
    const end = Math.min(right, view[2]) - w;
    function slot(top, left) {
      if (top - h < view[1] || top + h > view[3]) return;
      let best = -Infinity;
      const min3 = Math.max(view[0], left) + w;
      const consider = (u) => {
        if (u >= min3 && u <= end && u > best && !covered(u, top, w, h, panels2)) best = u;
      };
      consider(end);
      if (best !== end) for (const panel of panels2) consider(panel[0] - w);
      if (best > -Infinity) return [best, top];
    }
    return slot(y2 - 16, title) ?? slot(y2 - 30 - h - 2, x2) ?? slot(bottom + h + 2, x2) ?? [right - w, y2 - 16];
  }
  function wireBadge(c, g, link, owner, size, placed, view, panels2 = []) {
    const [x2, y2] = link._pos;
    const side = owner?.y < y2 ? 1 : -1;
    const w = 25 * size, h = 11 * size;
    let best = Infinity, at2;
    c.save();
    c.resetTransform();
    c.lineWidth = 26 * size;
    for (const [dx, dy] of [[0, 32], [0, 54], [0, -32], [0, -54], [-46, 7], [46, 7], [-46, -24], [46, -24]]) {
      const u = x2 + dx * size, v = y2 + dy * side * size;
      let cost = 0;
      if (u - w < view[0] || u + w > view[2] || v - h < view[1] || v + h > view[3]) cost += 16;
      if (covered(u, v, w, h, panels2)) cost += 16;
      if (owner && Math.abs(owner.x - u) < w + 21 && Math.abs(owner.y - v) < h + 21) cost += 6;
      if (placed.some(([a, b]) => Math.abs(a - u) < 2 * w && Math.abs(b - v) < 2 * h)) cost += 12;
      if (g.nodes.some((n) => {
        const [left, top] = n.pos;
        const width2 = n.flags.collapsed ? n._collapsed_width ?? 80 : n.size[0];
        return u + w > left - 2 && u - w < left + width2 + 2 && v + h > top - 32 && v - h < top + (n.flags.collapsed ? 0 : n.size[1]) + 2;
      })) cost += 5;
      if (cost >= best) continue;
      for (const l of g.links.values()) {
        if (!l.path) continue;
        if (c.isPointInStroke(l.path, u, v) || c.isPointInStroke(l.path, u - 15 * size, v) || c.isPointInStroke(l.path, u + 15 * size, v))
          cost += l === link ? 1 : 2;
        if (cost >= best) break;
      }
      if (cost < best) {
        best = cost;
        at2 = [u, v];
      }
      if (!best) break;
    }
    c.restore();
    return at2;
  }

  // src/rig.js
  var plates = [
    ["alate", -46, -19, 20, 19],
    ["instar", -40, -19, 22, 19],
    ["cimex", -21, -16, 10, 16],
    ["shield", 8, -16, 32, 16],
    ["collar", 5, -11, 15, 11],
    ["head", 22, -11, 39, 11],
    ["face", 10, -7, 20, 7],
    ["femur", -3, -5, 20, 5],
    ["tibia", -2, -6, 26, 6],
    ["tarsus", -2, -4, 14, 4],
    ["cerci", -2, -4, 12, 4],
    ["palp", -1, -3, 8, 3],
    ["flagellum", -1, -2, 10, 2],
    ["teeth", -1, -3, 6, 3],
    ["crush", -46, -32, 46, 32]
  ];
  var density = 7;
  var width = 1008;
  var parts = {};
  var x = 0;
  var y = 0;
  var row = 0;
  for (const [name, l, t, r, b] of plates) {
    const w = (r - l) * density, h = (b - t) * density;
    if (x + w > width) {
      y += row;
      row = 0;
      x = 0;
    }
    parts[name] = { l, t, w, h, x, y };
    row = Math.max(row, h);
    x += w;
  }
  var height = y + row;

  // src/specimens.js
  var { cos, sin, atan2, PI, min, max, hypot, sqrt, abs } = Math;
  var TAU = 2 * PI;
  var images = [];
  async function prepareRig() {
    const load = async (path) => {
      const img = new Image();
      img.src = "./art/" + path + ".png";
      await img.decode();
      return img;
    };
    const main = await load("cuticle");
    const shade = await load("contact");
    for (const ratio of [1, 0.5, 0.25]) {
      const map = (img) => {
        if (ratio === 1) return img;
        const surface = document.createElement("canvas");
        surface.width = width * ratio;
        surface.height = height * ratio;
        const ctx = surface.getContext("2d");
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, 0, 0, surface.width, surface.height);
        return surface;
      };
      images.push({ ratio, skin: map(main), shadow: map(shade) });
    }
  }
  var legAnchors = [
    // coxa, ankle, femur, tibia, tarsus
    [19.9, 8.2, 36.4, 22.9, 13.4, 15.2, 9.3],
    [10.5, 10.6, 3.8, 34.2, 13, 16.3, 9.8],
    [-2.4, 10.6, -34.5, 27.7, 18.75, 23.2, 11.4]
  ];
  var bedAnchors = [
    [9, 5, 16.8, 13.8, 7.2, 7.4, 4],
    [6.8, 6, 5.6, 19.5, 7.8, 9.3, 4.6],
    [3.7, 7, -11, 16.7, 9.7, 11, 4.6]
  ];
  function reach(b) {
    return (b.bed ? 20.8 : 39.6) * (b.size ?? 1);
  }
  function footprint(b, x2, y2, pad) {
    const co = cos(b.angle), si = sin(b.angle), dx = x2 - b.x, dy = y2 - b.y, s = b.size || 1;
    const a = dx * co + dy * si, c = -dx * si + dy * co;
    return (a / max(pad, (b.bed ? 21 : 42) * s)) ** 2 + (c / max(pad, (b.bed ? 15 : 19) * s)) ** 2 < 1.14;
  }
  var unit = (x2) => max(0, min(1, x2));
  var smooth = (x2) => unit(x2) ** 2 * (3 - 2 * unit(x2));
  function impactPose(age, reduced = false) {
    if (reduced) return { pressure: 0.8, kick: 0, curl: 0.8, split: 0.55, alpha: 0.84 };
    const slam = 0.44 + 0.56 * smooth(age / 0.065);
    const release = smooth((age - 0.075) / 0.14);
    const curl = smooth((age - 0.18) / 0.48);
    return {
      pressure: slam - 0.36 * release + 0.14 * curl,
      kick: sin(age * 31) * Math.exp(-age * 5.2),
      curl,
      split: smooth(age / 0.14) - 0.4 * curl,
      alpha: 1 - 0.23 * curl - 0.77 * smooth((age - 1.6) / 1.25)
    };
  }
  function feedingPose(b, t, reduced = false) {
    const age = t - (b.lastBite ?? -50);
    const wait = b.bite - t;
    const grip = reduced ? 1 : smooth((t - (b.gripped ?? t - 0.25)) / 0.22);
    const draw = reduced ? 0 : smooth((0.27 - wait) / 0.17) * (1 - smooth((0.095 - wait) / 0.095));
    const strike = reduced ? 0 : max(smooth(1 - wait / 0.1) * (wait >= 0 ? 1 : 0), 1 - smooth(age / 0.155));
    const chew = reduced ? 0 : sin(age * 39) * smooth(age / 0.09) * (1 - smooth((age - 0.18) / 0.27));
    return { grip, draw, strike, chew };
  }
  function pose(b, time, reduced, pressed, meal, impact) {
    const { bed, phase, contact } = b;
    const feet = b.feet ??= Array.from({ length: 6 }, () => ({}));
    const co = cos(b.angle), si = sin(b.angle), scale = b.size || 1;
    const pace = bed ? 3.9 : 7.7;
    const points = bed ? bedAnchors : legAnchors;
    for (let j = 0; j < 6; j++) {
      const foot = feet[j];
      const pair = j >> 1;
      const s = j & 1 ? -1 : 1;
      const [xa, ya, xp, yp, femur, tibia, tarsus] = points[pair];
      const f = (phase / TAU + 0.5 * ((pair + j) % 2)) % 1;
      const airborne = !reduced && !pressed && !contact && f > 0.59;
      const step = airborne ? (f - 0.59) / 0.41 : 0;
      const lift = sin(step * PI);
      const next = airborne ? pace * 0.82 : 0;
      const rx = b.x + ((xp + next) * co - s * yp * si) * scale;
      const ry = b.y + ((xp + next) * si + s * yp * co) * scale;
      if (reduced || foot.wx == null || hypot(foot.wx - rx, foot.wy - ry) > pace * 2.7) {
        foot.wx = rx;
        foot.wy = ry;
      }
      if (airborne) {
        if (!foot.wasUp) {
          foot.fromX = foot.wx;
          foot.fromY = foot.wy;
        }
        const q = step * step * (3 - 2 * step);
        foot.wx = foot.fromX * (1 - q) + rx * q;
        foot.wy = foot.fromY * (1 - q) + ry * q;
      }
      foot.wasUp = airborne;
      const dx = (foot.wx - b.x) / scale, dy = (foot.wy - b.y) / scale;
      const limit = (v, d2) => max(-d2, min(d2, v));
      const localX = xp + limit(dx * co + dy * si - xp, pace * 0.91);
      const localY = yp + limit((dy * co - dx * si) * s - yp, pace * 0.49);
      foot.wx = b.x + (localX * co - s * localY * si) * scale;
      foot.wy = b.y + (localX * si + s * localY * co) * scale;
      const brace = meal?.grip ?? 0;
      const pull = meal ? meal.draw - meal.strike : 0;
      const kick = impact ? impact.kick * (j % 3 === 0 ? 1 : -0.82) : 0;
      const curl = impact?.curl ?? 0;
      const unit2 = bed ? 0.56 : 1;
      const ax = pair === 0 ? xp + 2 : xp - (pair === 2 ? 3 : 0);
      const ay = pair === 0 ? yp * 0.61 : yp + 2;
      const xr = localX - xa + (ax - localX) * brace + unit2 * (pull * (pair - 1) * 1.7 + (4 - 5 * pair) * pressed + kick * 9);
      const yr = localY - ya - lift * 2.36 + (ay - localY) * brace + unit2 * (pressed * (pair === 1 ? 12 : 6) + kick * 6 - curl * (pair === 1 ? 18 : 13));
      const d = max(0.2, hypot(xr, yr));
      const fa = femur * (1 - 0.12 * lift), tb = tibia * (1 - 0.09 * lift);
      const h = min(d, (fa * fa - tb * tb + d * d) / (2 * d)), m = sqrt(max(0, fa * fa - h * h)) * (pair === 2 ? -1 : 1);
      const xk = xa + (h * xr - m * yr) / d;
      const yk = ya + (h * yr + m * xr) / d;
      const xf = xa + xr, yf = ya + yr;
      let toe = atan2(yf - yk, xf - xk) * 0.58 + [0.22, 1.94, 2.95][pair] * 0.42 + 0.24 * lift + pressed * (0.32 - j * 0.09) - curl * 1.14 + kick;
      if (pair === 0 && meal) toe += (-1.32 + 0.09 * meal.chew - toe) * brace;
      Object.assign(foot, { x: xa, y: ya * s, kx: xk, ky: yk * s, ax: xf, ay: yf * s, tx: xf + tarsus * cos(toe), ty: (yf + tarsus * sin(toe)) * s, lift, s });
    }
    return feet;
  }
  function drawSpecimen(c, b, t, reduced = false, flatten = 0, detail = 1, impact = null) {
    if (!images.length) return;
    const { bed, contact } = b;
    const size = b.size || 1;
    const img = images[detail * size > 3.1 ? 0 : detail * size > 1.47 ? 1 : 2];
    const { ratio } = img;
    const meal = contact && !flatten ? feedingPose(b, t, reduced) : null;
    const feet = pose(b, t, reduced, flatten, meal, impact);
    const move = reduced || flatten ? 0 : 1;
    const pressure = b.impact ?? 1;
    const kick = impact?.kick ?? 0;
    const shiver = move * (!contact ? sin(b.phase * 2) * 0.34 : 0.78 * meal.chew);
    const thrust = meal ? meal.strike - 0.92 * meal.draw + 0.29 * meal.chew : 0;
    const jaw = meal ? 0.15 + meal.strike * 1.35 + 0.75 * abs(meal.chew) - 0.55 * meal.draw : 0.1;
    const headMove = (bed ? 1.54 : 2.72) * thrust + shiver;
    const tail = move * (contact ? 0.082 * thrust : 0.046 * sin(b.phase + 0.18));
    const sa = sin(b.angle), ca = cos(b.angle);
    let sheet = img.skin;
    function draw(name) {
      const p = parts[name];
      c.drawImage(sheet, p.x * ratio, p.y * ratio, p.w * ratio, p.h * ratio, p.l, p.t, p.w / density, p.h / density);
    }
    function stick(name, x2, y2, X, Y, w, len, mirror = 1) {
      const dx = X - x2, dy = Y - y2, d = hypot(dx, dy);
      if (d < 0.02) return;
      c.save();
      c.transform(dx / len, dy / len, -dy * w * mirror / d, dx * w * mirror / d, x2, y2);
      draw(name);
      c.restore();
    }
    function place(name, x2, y2, a2, scaleX, scaleY) {
      c.save();
      c.translate(x2, y2);
      c.rotate(a2);
      c.scale(scaleX, scaleY);
      draw(name);
      c.restore();
    }
    function appendages(shadow) {
      for (const f of feet) {
        const size2 = (bed ? 0.55 : 0.98) * (1 + f.lift * 0.1);
        if (shadow) c.save();
        if (shadow) c.translate(0.6 + f.lift, 0.75 + 1.4 * f.lift);
        stick("femur", f.x, f.y, f.kx, f.ky, size2, 16, f.s);
        stick("tibia", f.kx, f.ky, f.ax, f.ay, size2, 20, f.s);
        stick("tarsus", f.ax, f.ay, f.tx, f.ty, size2, 11, f.s);
        if (shadow) c.restore();
      }
    }
    function antenna(side) {
      const seed = b.id * 0.71 + (side < 0 ? 0.2 : 2);
      const now = t * move;
      let x2 = (bed ? 16.1 : 33.35) + headMove, y2 = (bed ? 2.45 : 4.7) * side;
      const count = bed ? 4 : 11;
      let angle;
      for (let i = 0; i < count; i++) {
        const u = i / count;
        const length = bed ? [2.3, 4.53, 3.8, 4.2][i] : i ? 6.55 : 4.55;
        const a2 = i / 10;
        const whip = 0.23 * sin(now * 4.9 - a2 * 4.6 + seed) + 0.19 * cos(now * 2.45 - a2 * 2.1 + seed);
        const probe = b.action === "probe" && move ? 0.47 * (0.5 + 0.5 * sin(now * 7 + seed)) : 0;
        const fold = meal ? meal.grip * (0.54 + u * 0.44 + 0.23 * meal.draw) : probe + flatten * (0.66 + 0.45 * u) + kick * side * 0.54;
        angle = side * ((bed ? [1.1, 0.64, 0.27, 0.15][i] : 0.78 - 0.61 * u + 0.17 * sin(a2 * 7 + seed)) + whip + 0.036 * sin(now * 6.37 + seed + i * 0.42) + fold + 0.16 * thrust);
        const dx = cos(angle) * length, dy = sin(angle) * length;
        const girth = (bed ? 0.68 : 0.88) * (1.25 - 0.77 * u);
        stick("flagellum", x2, y2, x2 + dx * 1.06, y2 + dy * 1.06, girth, 8);
        x2 += dx;
        y2 += dy;
      }
    }
    c.save();
    c.translate(b.x, b.y);
    c.rotate(b.angle);
    c.scale(size, size);
    if (flatten) {
      place("crush", 0, 1, 0.14 * pressure, flatten * (bed ? 0.67 : 1.14), flatten * (bed ? 0.8 : 1.25));
      c.translate(-5 * flatten, pressure * (4 + 4 * kick) * flatten);
      c.rotate(pressure * ((bed ? 0.51 : 0.26) * flatten + 0.13 * kick));
    }
    const a = bed ? "cimex" : b.alate ? "alate" : "instar";
    c.save();
    const z = (1 - flatten) * (bed ? 1.25 : 2.75);
    c.translate((ca * 0.73 + sa) * z, (ca - 0.73 * sa) * z);
    sheet = img.shadow;
    appendages(true);
    place(a, 0, 0, tail, 1, 1.04);
    draw(bed ? "face" : "head");
    draw(bed ? "collar" : "shield");
    c.restore();
    sheet = img.skin;
    appendages(false);
    if (!bed) for (const s of [-1, 1]) {
      place("cerci", -32.5, s * 6, s * (2.61 + 0.083 * move * sin(t * 9.5 + s)), 1.24, 1);
    }
    for (const s of [-1, 1]) {
      antenna(s);
      const x2 = bed ? 17.1 : 34.8, m = bed ? 0.61 : 1;
      const twitch = 0.17 * move * sin(10 * t + s) + 0.32 * jaw;
      place("palp", x2 + headMove, s * 2.67 * m, s * (0.63 + twitch), m, s * m);
      place("teeth", x2 + headMove, s * 1.73 * m, -s * (0.12 + jaw * 0.27), m * 1.16, s * m);
    }
    const crush = 1 - 0.62 * flatten;
    const tilt = pressure * flatten;
    place(bed ? "face" : "head", headMove, shiver * 0.71, shiver * 0.025 + 0.12 * tilt, 1, crush);
    place(a, shiver * 0.5 + thrust * 1.7, shiver, tail - 0.32 * tilt, 1 + flatten * 0.14, crush);
    if (impact && !bed && b.alate) {
      const p = parts[a], half = p.h / 2;
      c.save();
      c.translate(10, 0);
      c.rotate(-pressure * (impact.split * 0.51 + kick * 0.17));
      c.drawImage(
        sheet,
        p.x * ratio,
        (p.y + (pressure > 0 ? half : 0)) * ratio,
        p.w * ratio,
        half * ratio,
        p.l - 10,
        pressure > 0 ? 0 : p.t,
        p.w / density,
        half / density
      );
      c.restore();
    }
    place(bed ? "collar" : "shield", headMove * 0.63 + flatten * 1.5, shiver - 0.9 * tilt, shiver * 0.022 + 0.21 * tilt, 1, crush);
    c.restore();
  }

  // src/routes.js
  var min2 = Math.min;
  var max2 = Math.max;
  var abs2 = Math.abs;
  var clamp2 = (v, l, h) => max2(l, min2(h, v));
  function axis(p, i, t) {
    const k = 1 - t;
    return k * k * k * p[i] + 3 * k * t * (k * p[i + 2] + t * p[i + 4]) + t * t * t * p[i + 6];
  }
  function onRoute(p, t) {
    const count = (p.length - 2) / 6, f = clamp2(t, 0, 1) * count, i = min2(count - 1, Math.floor(f));
    return { x: axis(p, i * 6, f - i), y: axis(p, i * 6 + 1, f - i) };
  }
  function direct({ x: x2, y: y2, u, v }, a, b = a) {
    return [x2, y2, x2 + a, y2, u - b, v, u, v];
  }
  function via({ x: x2, y: y2, u, v }, lane, left, right) {
    const lead = (h, gap) => min2((u - x2) * 0.35, gap + 9, clamp2(abs2(h) * 1.25, 43, 168));
    const a = lead(y2 - lane, left - x2), b = lead(v - lane, u - right);
    const l = x2 + a, r = u - b;
    return [
      x2,
      y2,
      x2 + a * 0.53,
      y2,
      l - a * 0.55,
      lane,
      l,
      lane,
      l + (r - l) / 3,
      lane,
      r - (r - l) / 3,
      lane,
      r,
      lane,
      r + b * 0.55,
      lane,
      u - b * 0.53,
      v,
      u,
      v
    ];
  }
  function returning({ x: x2, y: y2, u, v }, lane) {
    const a = clamp2(abs2(y2 - lane) * 0.58, 36, 52), b = clamp2(abs2(v - lane) * 0.58, 36, 52);
    return [
      x2,
      y2,
      x2 + a,
      y2,
      x2 + a,
      lane,
      x2,
      lane,
      x2 + (u - x2) / 3,
      lane,
      u + (x2 - u) / 3,
      lane,
      u,
      lane,
      u - b,
      lane,
      u - b,
      v,
      u,
      v
    ];
  }
  function sample(p, dense = false) {
    let x2 = p[0], y2 = p[1], l = x2, r = x2, t = y2, b = y2, length = 0;
    const lines2 = [];
    for (let i = 0; i < p.length - 2; i += 6) {
      const steps = dense ? p.length === 8 ? 8 : 5 : p.length === 8 ? 16 : i === 6 ? 8 : 9;
      for (let j = 1; j <= steps; j++) {
        const u = axis(p, i, j / steps), v = axis(p, i + 1, j / steps), dx = u - x2, dy = v - y2;
        const d = Math.sqrt(dx * dx + dy * dy);
        lines2.push({ x: x2, y: y2, u, v, dx, dy, d, l: min2(x2, u), r: max2(x2, u), t: min2(y2, v), b: max2(y2, v) });
        length += d;
        l = min2(l, u);
        r = max2(r, u);
        t = min2(t, v);
        b = max2(b, v);
        x2 = u;
        y2 = v;
      }
    }
    return { p, lines: lines2, l, r, t, b, length };
  }
  var clear = (a, b, gap) => a.r + gap < b.l || b.r + gap < a.l || a.b + gap < b.t || b.b + gap < a.t;
  function interference(a, b) {
    if (clear(a, b, 10)) return 0;
    let penalty = 0;
    for (const s of a.lines) {
      if (clear(s, b, 10)) continue;
      let near = false;
      for (const z of b.lines) {
        if (clear(s, z, 10)) continue;
        const x2 = s.x - z.x, y2 = s.y - z.y;
        const first = x2 * z.dy - y2 * z.dx, second = first + s.dx * z.dy - s.dy * z.dx;
        const third = s.dx * y2 - s.dy * x2, fourth = third + s.dy * z.dx - s.dx * z.dy;
        if (first * second < 0 && third * fourth < 0) penalty += 155;
        if (near || Math.abs(s.dx * z.dx + s.dy * z.dy) < s.d * z.d * 0.86) continue;
        const k = clamp2((x2 * z.dx + y2 * z.dy) / (z.d * z.d || 1), 0, 1);
        const dx = x2 - k * z.dx, dy = y2 - k * z.dy;
        if (dx * dx + dy * dy < 100) near = true;
      }
      if (near && Math.abs(s.x - a.p[0]) + Math.abs(s.y - a.p[1]) > 19) penalty += min2(25, s.d) * 3.2;
    }
    return penalty;
  }
  function price(edge, route, boxes, others, best) {
    let cost = route.length * 0.5;
    if (route !== edge.base) cost += route.p.length > 8 ? 22 : 6;
    for (const box of boxes) {
      const own = box.id === edge.from || box.id === edge.to;
      if (own && edge.u >= edge.x || clear(route, box, 8)) continue;
      for (const s of route.lines) {
        if (clear(s, box, 8)) continue;
        const x2 = (s.x + s.u) * 0.5, y2 = (s.y + s.v) * 0.5;
        if (own && abs2(x2 - (box.id === edge.from ? edge.x : edge.u)) < 13) continue;
        const inset = min2(x2 - box.l, box.r - x2, y2 - box.t, box.b - y2);
        if (inset >= 0) cost += 120 + s.d * 5;
        else if (inset > -8) cost += min2(30, s.d) * 0.28 * (8 + inset);
      }
      if (cost >= best) return cost;
    }
    for (const other of others) if (other !== edge) {
      cost += interference(route, other.route);
      if (cost >= best) break;
    }
    return cost;
  }
  function candidates(e, boxes) {
    const { x: x2, y: y2, u, v } = e, dx = u - x2;
    const list2 = [e.base], add = (p) => list2.push(sample(p, e.dense));
    if (dx < -32) {
      const a = boxes.find((b2) => b2.id === e.from), b = boxes.find((b2) => b2.id === e.to);
      if (a && b) {
        const gap = max2(a.t, b.t) - min2(a.b, b.b);
        if (gap > 25) add(returning(e, (max2(a.t, b.t) + min2(a.b, b.b)) * 0.5));
        else {
          const top = min2(a.t, b.t), bottom = max2(a.b, b.b);
          add(returning(e, top - 16));
          add(returning(e, bottom + 22));
          for (const box of boxes) if (box.l < x2 && box.r > u && box.b < top - 36 && box.b > top - 145)
            add(returning(e, box.b + 17));
        }
      }
      return list2;
    }
    if (dx <= 12) return list2;
    const arm = min2(80, dx * 0.32);
    add(direct(e, arm));
    if (!e.dense) {
      add(direct(e, arm * 0.64, dx * 0.68));
      add(direct(e, dx * 0.68, arm * 0.64));
    }
    if (dx < 118) return list2;
    const lanes = /* @__PURE__ */ new Set();
    let left = u, right = x2;
    for (const b of boxes) {
      if (b.id === e.from || b.id === e.to || b.l <= x2 + 14 || b.r >= u - 14) continue;
      left = min2(left, b.l);
      right = max2(right, b.r);
      lanes.add(b.t - 14);
      lanes.add(b.b + 24);
    }
    if (abs2(y2 - v) < 52) {
      lanes.add(min2(y2, v) - 20);
      lanes.add(max2(y2, v) + 20);
    }
    for (const h of lanes) {
      if (max2(abs2(y2 - h), abs2(v - h)) > dx * 0.72 + 65) continue;
      add(via(e, h, left, right));
    }
    return list2;
  }
  function planRoutes(links, boxes) {
    boxes = boxes.slice().sort((a, b) => a.id - b.id);
    const dense = links.length > 32;
    const edges2 = links.map((e) => {
      const distance2 = Math.hypot(e.x - e.u, e.y - e.v);
      const base = sample(direct(e, distance2 * 0.25), dense);
      return { ...e, dense, distance: distance2, base, route: base };
    }).sort((a, b) => a.distance - b.distance || a.id - b.id);
    for (let pass = 0; pass < (dense ? 1 : 2); pass++) for (const e of edges2) {
      if (e.u >= e.x - 32 && e.u <= e.x + 12) continue;
      let best = price(e, e.base, boxes, edges2, Infinity);
      e.route = e.base;
      if (best <= e.base.length * 0.5 + 6) continue;
      e.choices ??= candidates(e, boxes);
      for (let i = 1; i < e.choices.length; i++) {
        const c = e.choices[i], cost = price(e, c, boxes, edges2, best);
        if (cost < best) {
          best = cost;
          e.route = c;
        }
      }
    }
    return new Map(edges2.map((e) => [e.id, { curve: e.route.p, native: e.route === e.base }]));
  }
  function thirds(p) {
    if (p.length > 8) return p;
    const result = p.slice(0, 2);
    for (let i = 0; i < 3; i++) {
      const a = i / 3, b = (i + 1) / 3;
      for (const t of [a, b]) for (let j = 0; j < 2; j++) {
        const d = (1 - t) ** 2 * (p[j + 2] - p[j]) + 2 * t * (1 - t) * (p[j + 4] - p[j + 2]) + t * t * (p[j + 6] - p[j + 4]);
        result.push(axis(p, j, t) + (t === a ? d : -d) / 3);
      }
      result.push(axis(p, 0, b), axis(p, 1, b));
    }
    return result;
  }
  function approach(before, target, alpha) {
    const split = before.length !== target.length;
    const a = split ? thirds(before) : before, b = split ? thirds(target) : target;
    const last = b.length - 2, p = b.slice();
    let delta = 0;
    for (let i = 2; i < last; i++) {
      const j = i % 2, f = clamp2((i - j - 2) / (last - 4), 0, 1);
      const carry = (1 - f) * (b[j] - a[j]) + f * (b[last + j] - a[last + j]);
      const lag = (a[i] + carry - b[i]) * (1 - alpha);
      delta = max2(delta, abs2(lag));
      p[i] += lag;
    }
    return delta < 0.18 ? target : p;
  }

  // src/wires.js
  function geometry(g) {
    const boxes = [], links = [];
    for (const n of g.nodes) {
      const [l, y2] = n.pos, c = n.flags?.collapsed;
      boxes.push({ id: n.id, l, t: y2 - 30, r: l + (c ? n._collapsed_width ?? 80 : n.size[0]), b: y2 + (c ? 0 : n.size[1]) });
    }
    for (const l of g.links.values()) {
      if (l.parentId != null || l.origin_slot < 0 || l.target_slot < 0) continue;
      const a = g.getNodeById(l.origin_id), b = g.getNodeById(l.target_id);
      if (!a?.outputs?.[l.origin_slot] || !b?.inputs?.[l.target_slot]) continue;
      const [x2, y2] = a.getOutputPos(l.origin_slot), [u, v] = b.getInputPos(l.target_slot);
      links.push({ id: l.id, link: l, from: a.id, to: b.id, x: x2, y: y2, u, v });
    }
    return { g, boxes, links };
  }
  function same(a, b) {
    if (!a || a.g !== b.g || a.boxes.length !== b.boxes.length || a.links.length !== b.links.length) return false;
    for (let i = 0; i < a.boxes.length; i++) {
      const p = a.boxes[i], q = b.boxes[i];
      if (p.id !== q.id || p.l !== q.l || p.r !== q.r || p.t !== q.t || p.b !== q.b) return false;
    }
    for (let i = 0; i < a.links.length; i++) {
      const p = a.links[i], q = b.links[i];
      if (p.link !== q.link || p.x !== q.x || p.y !== q.y || p.u !== q.u || p.v !== q.v) return false;
    }
    return true;
  }
  function installRoutes(view, player) {
    const renderer = view.linkRenderer.pathRenderer;
    const { drawLink, buildSplinePath, calculateCenterPoint, computeConnectionPoint } = renderer;
    const draw = view.drawConnections;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let scene, paths = /* @__PURE__ */ new Map(), moving = false, last = 0;
    function update(g) {
      const next = geometry(g), changed = !same(scene, next);
      if (!changed && !moving) return 0;
      const now = performance.now();
      const factor = player.parked || reduced.matches ? 1 : 1 - Math.exp(-Math.min(32, Math.max(1, now - last)) / 33);
      last = now;
      if (changed) {
        const solved = planRoutes(next.links, next.boxes);
        for (const row2 of next.links) {
          const route = solved.get(row2.id), old = paths.get(row2.id);
          route.link = row2.link;
          route.current = old?.link === row2.link && (!route.native || old.current !== old.curve || !old.native) ? old.current : route.curve;
        }
        scene = next;
        paths = solved;
      }
      moving = false;
      for (const row2 of paths.values()) {
        if (row2.current === row2.curve) continue;
        row2.current = factor === 1 ? row2.curve : approach(row2.current, row2.curve, factor);
        if (row2.current !== row2.curve) moving = true;
      }
    }
    view.drawConnections = function(ctx) {
      if (!this.graph || this.links_render_mode !== 2) {
        moving = false;
        scene = null;
        paths.clear();
        return draw.call(this, ctx);
      }
      update(this.graph);
      const area = this.visible_area;
      let left = area[0], right = left + area[2], top = area[1], bottom = top + area[3];
      for (const { current: p } of paths.values()) {
        if (p.length === 8) continue;
        const x0 = Math.min(p[0], p[18]), x1 = Math.max(p[0], p[18]);
        const y0 = Math.min(p[1], p[19]), y1 = Math.max(p[1], p[19]);
        if (x0 > right && Math.min(p[2], p[16]) <= right) right = x0;
        if (x1 < left && Math.max(p[2], p[16]) >= left) left = x1;
        if (y0 > bottom && Math.min(p[7], p[13]) <= bottom) bottom = y0;
        if (y1 < top && Math.max(p[7], p[13]) >= top) top = y1;
      }
      if (left === area[0] && right === area[0] + area[2] && top === area[1] && bottom === area[1] + area[3])
        return draw.call(this, ctx);
      this.visible_area = [left, top, right - left, bottom - top];
      try {
        return draw.call(this, ctx);
      } finally {
        this.visible_area = area;
      }
    };
    const path = Symbol("Pipework spline");
    renderer.drawLink = function(ctx, data, context) {
      const route = paths.get(Number(data.id));
      if (route && (!route.native || route.current !== route.curve) && context.style.mode === "spline" && data.startDirection === "right" && data.endDirection === "left") {
        const p = route.current;
        if (data.startPoint.x === p[0] && data.startPoint.y === p[1] && data.endPoint.x === p.at(-2) && data.endPoint.y === p.at(-1)) {
          const controls = [];
          for (let i = 2; i < p.length - 2; i += 2) controls.push({ x: p[i], y: p[i + 1] });
          controls[path] = p;
          data.controlPoints = controls;
        }
      }
      return drawLink.call(this, ctx, data, context);
    };
    renderer.buildSplinePath = function(target, a, b, from, to, controls) {
      const p = controls?.[path];
      if (!p || p.length === 8) return buildSplinePath.call(this, target, a, b, from, to, controls);
      target.moveTo(p[0], p[1]);
      for (let i = 2; i < p.length; i += 6) target.bezierCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3], p[i + 4], p[i + 5]);
    };
    renderer.computeConnectionPoint = function(data, t, context) {
      const p = data.controlPoints?.[path];
      return p ? onRoute(p, t) : computeConnectionPoint.call(this, data, t, context);
    };
    renderer.calculateCenterPoint = function(data, context) {
      const p = data.controlPoints?.[path];
      if (!p) return calculateCenterPoint.call(this, data, context);
      const c = data.centerPos = onRoute(p, 0.5);
      if (context.style.centerMarkerShape === "arrow") {
        const d = onRoute(p, 0.51);
        data.centerAngle = Math.atan2(d.y - c.y, d.x - c.x);
      }
    };
    return () => {
      if (moving) view.setDirty(false, true);
    };
  }

  // src/workbench.js
  var unavailable = /^(?:Experimental\.ToggleVueNodes|Workspace\.ToggleSidebarTab\.(?:apps|model-library|assets)|Workspace\.ToggleBottomPanelTab\.logs-terminal|Comfy\.(?:Graph\.(?:ConvertToSubgraph|UnpackSubgraph|EditSubgraphWidgets|ToggleWidgetPromotion|ExitSubgraph)|Subgraph\.|GroupNode\.|MaskEditor\.|Memory\.|User\.|Manager\.|Help\.Open|ContactSupport|BrowseTemplates|BrowseModelAssets|RefreshNodeDefinitions|ToggleLinear|ToggleAssetAPI|OpenManagerDialog|OpenClipspace|Dev\.ShowModelSelector|PublishSubgraph)|MaskEditor\.)/;
  var unsupportedSettings = /* @__PURE__ */ new Set([
    "Comfy.Locale",
    "Comfy.Workflow.WarnBlueprintOverwrite",
    "Comfy.Graph.DeduplicateSubgraphNodeIds",
    "Comfy.Workflow.Persist",
    "Comfy.NodeReplacement.Enabled",
    "Comfy.RightSidePanel.ShowErrorsTab",
    "Comfy.Queue.MaxHistoryItems"
  ]);
  var hiddenSetting = /^(?:Comfy\.QueueButton\.BatchCountLimit|Comfy\.(?:Assets\.|AppBuilder\.|MaskEditor\.|Server\.|VueNodes\.|Notification\.|Extension\.|NodeBadge.ShowApiPricing|ModelLibrary\.|Memory\.|Templates\.|Execution\.|Workflow.ShowMissingModelsWarning|Desktop\.|UseNewMenu|DevMode|Toast.DisableReconnectingToast|VersionCompatibility\.|Release\.)|MaskEditor\.)/;
  function installWorkbench(m, host, help, inspect, notice, trace, view, replaceBroken) {
    const excluded = /^(?:Convert to Subgraph|Convert to Group Node|Manage Group Nodes|Open in Mask Editor|Open in 3D Viewer|Upload Image|Queue Selected)/;
    for (const key of ["getNodeMenuOptions", "getCanvasMenuOptions"]) {
      const get = view[key].bind(view);
      view[key] = (...args) => {
        const list2 = get(...args).filter((e) => !excluded.test(e?.content || ""));
        while (list2[0] === null) list2.shift();
        while (list2.at(-1) === null) list2.pop();
        const n = args[0];
        if (key === "getNodeMenuOptions" && n?.hp === 0) list2.unshift({ content: "Replace node", callback: () => replaceBroken(n) }, null);
        return list2.filter((v, i) => v || list2[i - 1]);
      };
    }
    const stores = m._p._s;
    const menu = stores.get("menuItem");
    const helpButton = document.querySelector('[data-testid="help-center-button"]');
    if (helpButton) helpButton.addEventListener("click", (ev) => {
      ev.preventDefault();
      ev.stopImmediatePropagation();
      help();
    }, true);
    for (const id2 of ["model-library", "apps", "assets"]) m.sidebarTab.unregisterSidebarTab(id2);
    for (const cmd of m.command.commands) {
      if (unavailable.test(cmd.id)) {
        cmd.pipeworkHidden = true;
        cmd.category = void 0;
        if (cmd.id !== "Comfy.Graph.ExitSubgraph") cmd.function = () => notice("This command is unavailable offline.");
      }
      if (cmd.id === "Comfy.Help.AboutComfyUI") cmd.pipeworkLabel = "About Pipework";
      if (cmd.id === "Comfy.ToggleHelpCenter") cmd.function = help;
      if (cmd.id === "Workspace.ToggleBottomPanelTab.logs-terminal") cmd.function = () => m.bottomPanel.togglePanel("terminal");
    }
    for (const [name, setting] of Object.entries(m.setting.settings)) {
      if (unsupportedSettings.has(name) || hiddenSetting.test(name)) setting.type = "hidden";
    }
    const clean = (items) => {
      const kept = [];
      for (const entry of items) {
        if (entry.items) entry.items = clean(entry.items);
        if (unavailable.test(entry.comfyCommand?.id) || entry.comfyCommand?.id === "Comfy.Help.AboutComfyUI" || entry.items?.length === 0) continue;
        if (entry.separator && (!kept.length || kept.at(-1).separator)) continue;
        kept.push(entry);
      }
      if (kept.at(-1)?.separator) kept.pop();
      return kept;
    };
    menu.menuItems = clean(menu.menuItems);
    menu.registerMenuGroup(["Help"], [
      { label: "Controls and repair", icon: "mdi mdi-school-outline", command: help },
      { label: "Nodes and links", icon: "mdi mdi-tune-variant", command: () => inspect() },
      { label: "About Pipework", icon: "pi pi-info-circle", command: () => m.command.execute("Comfy.Help.AboutComfyUI") }
    ]);
    host.commandName = (id2) => {
      const cmd = m.command.commands.find((c) => c.id === id2);
      return cmd?.pipeworkLabel || cmd?.label || "an existing command";
    };
    const bar = m.bottomPanel;
    bar.panels.terminal.tabs = [];
    bar.registerBottomPanelTab({ id: "pw-pipeline", title: "Execution trace", type: "custom", targetPanel: "terminal", render: trace });
    bar.activeBottomPanelTabId = bar.activePanel === "terminal" ? "pw-pipeline" : bar.activeBottomPanelTabId;
    menu.registerCommands(["View"], ["Workspace.ToggleSidebarTab.node-library", "Workspace.ToggleSidebarTab.workflows", "Workspace.ToggleSidebarTab.pipework"]);
    const open = () => bar.togglePanel("terminal");
    menu.registerMenuGroup(["View"], [{ label: "Execution trace", icon: "pi pi-list", command: open }]);
    host.storageWarning = () => notice("Cannot save in browser storage. Save a copy with Graph \u2192 Export.", true, 8);
  }

  // src/flow.js
  var byType = (type) => Object.values(defs).find((d) => d.out?.includes(type))?.name;
  var sameBranch = (a, b) => a.parts.length === b.parts.length && a.parts.every((part, i) => part.node === b.parts[i].node && part.weight === b.parts[i].weight);
  var nonempty = (c) => c.parts.some((p) => p.weight > 0 && p.text.trim());
  var lo = (obj, name) => Math.abs(obj.mods.filter((m) => m.name === name).reduce((a, b) => a + b.strength, 0)) > 1e-8;
  var modified = (p, name) => lo(p.model, name) && [p.positive, p.negative].every((c) => c.parts.filter((e) => e.weight > 0).every((e) => lo(e.clip, name)));
  var pixels = (x2 = 0) => Math.max(8, Math.round(x2 / 8) * 8);
  var chunk = (w, h, batch = 1) => ({ w, h, batch, passes: [] });
  function explainMissing(n, name, kind) {
    if (kind === "MODEL") return "The sampler needs model weights to predict how to remove noise.";
    if (kind === "CLIP") return "CLIP encodes the prompt before it can guide the sampler.";
    if (kind === "VAE") return n.type === "VAEDecode" ? "The sampler outputs a latent. A VAE is required to decode it into pixels." : "A VAE must encode the image before it enters latent space.";
    if (kind === "LATENT") return name === "latent_image" ? "The sampler needs an initial grid. Start with an empty latent or encode a source image." : "This socket takes a latent grid. Use VAE Encode to convert pixels.";
    if (kind === "MASK") return "The mask tells the sampler where it may change the source.";
    if (kind === "IMAGE") return defs[n.type].sink ? "This output needs pixels. Send the sampled latent through VAE Decode first." : "Use a source that outputs image pixels.";
    if (kind === "CONTROL_NET") return "An edge map also needs ControlNet weights to guide the model.";
    if (name === "negative") return "Encode the negative prompt separately, even if it is empty. Guidance compares the two conditions.";
    return "This input expects the result of text encoding. Connect the CONDITIONING output.";
  }
  function fields(n, params, error) {
    const rules = defs[n.type].fields;
    for (const [key, f] of Object.entries(rules || {})) {
      const v = params[key];
      const fail = (why, detail) => error(n, key + " \xB7 " + why, { key, detail, code: "parameter" });
      if (f.options) {
        if (!f.options.includes(v)) fail("Choose an available option.", "The local library contains the supplied lesson files.");
      } else if (f.lines) {
        if (typeof v !== "string") fail("Enter text.");
        else if (key === "filename_prefix" && (!v.trim() || /[\\/]/.test(v))) fail("Use a filename without path separators.", "This field names the output. Leave out folder paths.");
      } else if (!Number.isFinite(v) || v < f.min || v > f.max || f.step >= 1 && !Number.isInteger(v / f.step)) {
        const size = f.step === 8;
        fail(
          "Enter a number from " + f.min + " to " + f.max + (size ? ", divisible by 8" : f.step === 1 ? ", whole numbers only" : "") + ".",
          size ? "Each latent cell spans eight pixels. For example, 768 \xF7 8 = 96." : "Check the allowed range."
        );
      }
    }
    if (n.type === "Canny" && params.low_threshold >= params.high_threshold)
      error(n, "low_threshold must be less than high_threshold.", { key: "low_threshold", detail: "The high threshold identifies strong edges. The low threshold admits weaker edges connected to them.", code: "threshold" });
    if (n.type === "ControlNetApplyAdvanced" && params.start_percent >= params.end_percent)
      error(n, "ControlNet has no active interval. Set the start before the end.", { key: "start_percent", detail: "Try 0.1 and 0.8 to guide sampling between 10% and 80% of the pass.", code: "interval" });
  }
  function infer(n, i, p, error) {
    const d = defs[n.type];
    const emit = (...items) => items.map((value, k) => ({ ...value, kind: d.out[k], producer: n, slot: k }));
    const err = (key, why, detail) => error(n, why, { key, detail, code: "semantics" });
    switch (n.type) {
      case "CheckpointLoaderSimple":
        return emit(...[0, 1, 2].map(() => ({ base: p.ckpt_name, mods: [] })));
      case "VAELoader":
        return emit({ base: p.vae_name, mods: [] });
      case "LoraLoader": {
        const adjust = (base, strength) => ({ ...base, mods: [...base.mods, { name: p.lora_name, strength, node: n }] });
        return emit(adjust(i.model, p.strength_model), adjust(i.clip, p.strength_clip));
      }
      case "CLIPTextEncode":
        return emit({ parts: [{ clip: i.clip, node: n, text: p.text, weight: 1 }], controls: [] });
      case "ConditioningCombine":
      case "ConditioningAverage": {
        const a = i.conditioning_1 || i.conditioning_to, b = i.conditioning_2 || i.conditioning_from;
        const mul = (c, w2) => c.parts.map((v) => ({ ...v, weight: w2 * v.weight })).filter((v) => v.weight > 0);
        const w = p.conditioning_to_strength;
        const parts2 = [...mul(a, w ?? 1), ...mul(b, w === void 0 ? 1 : 1 - w)];
        if (parts2.length > 64) {
          err("conditioning_to", "Too many combined conditions.", "Use up to 64 conditions.");
          return [];
        }
        return emit({ parts: parts2, controls: [...a.controls, ...w === void 0 ? b.controls : []] });
      }
      case "LoadImage":
      case "LoadImageMask": {
        const f = assets[p.image];
        const mask2 = { ...chunk(f.width, f.height), file: p.image, alpha: (p.channel ?? "alpha") === "alpha", channel: p.channel || "alpha", meaningful: f.mask || !!p.channel && p.channel !== "alpha" };
        if (n.type === "LoadImageMask") return emit(mask2);
        return emit({ ...chunk(f.width, f.height), file: p.image, edges: !!f.edges }, mask2);
      }
      case "Canny":
        return emit({ ...i.image, edges: true, thresholds: [p.low_threshold, p.high_threshold] });
      case "ControlNetLoader":
        return emit({ base: p.control_net_name });
      case "ControlNetApplyAdvanced": {
        const attach = (c, role) => ({ ...c, controls: [...c.controls, { node: n, role, image: i.image, model: i.control_net.base, strength: p.strength, start: p.start_percent, end: p.end_percent }] });
        return emit(attach(i.positive, "positive"), attach(i.negative, "negative"));
      }
      case "EmptyLatentImage":
        return emit(chunk(p.width, p.height, p.batch_size));
      case "VAEEncode":
      case "VAEEncodeForInpaint": {
        const a = i.pixels;
        if (i.mask && !i.mask.meaningful) err("mask", "Empty mask. Check the alpha channel.", "A fully opaque PNG leaves no editable area.");
        return emit({ ...chunk(pixels(a.w), pixels(a.h), a.batch), passes: a.passes, origin: a.file, source: a, vae: i.vae, mask: i.mask, grow: p.grow_mask_by || 0 });
      }
      case "SetLatentNoiseMask":
        if (!i.mask.meaningful) err("mask", "An empty mask blocks all noise.", "Check the image and mask channel.");
        return emit({ ...i.samples, mask: i.mask, grow: 0 });
      case "ImageScaleBy":
        return emit({ ...i.image, w: Math.max(1, Math.round(i.image.w * p.scale_by)), h: Math.max(1, Math.round(i.image.h * p.scale_by)) });
      case "LatentUpscale":
      case "LatentUpscaleBy": {
        const a = i.samples, by = n.type === "LatentUpscaleBy";
        const w = by ? pixels(a.w * p.scale_by) : p.width, h = by ? pixels(a.h * p.scale_by) : p.height;
        if (w > 4096 || h > 4096) err("scale_by", "The grid is too large.", "Width and height must each be at most 4096 pixels.");
        return emit({ ...a, w, h, scaledAfter: a.passes.length, upscale: n });
      }
      case "KSampler": {
        const a = i.latent_image;
        if (!nonempty(i.positive)) error(i.positive.parts[0]?.node || n, "Describe the scene in the positive prompt.", { key: "text", code: "emptyPrompt", detail: "An empty positive prompt gives the sampler no text to follow." });
        if (sameBranch(i.positive, i.negative))
          error(n, "Use separate positive and negative conditions.", { i: 2, kind: "CONDITIONING", code: "shared", detail: "Encode the prompts independently. Guidance compares the two conditions." });
        const pass = {
          node: n,
          model: i.model,
          positive: i.positive,
          negative: i.negative,
          params: p,
          origin: a.origin,
          mask: a.mask,
          scaledAfter: a.scaledAfter,
          upscale: a.upscale,
          w: a.w,
          h: a.h
        };
        return emit({ ...a, passes: [...a.passes, pass] });
      }
      case "VAEDecode":
        return emit({ ...i.samples, vae: i.vae, decoder: n });
      case "SaveImage":
      case "PreviewImage":
        return [];
      default:
        throw Error("Missing local operator " + n.type);
    }
  }
  function objectives(img, sink, index) {
    const level = levels[index], kind = level.kind;
    const goals2 = [];
    function goal(pass, node, what, why, detail, key) {
      goals2.push({ pass: !!pass, node, what, why, detail, key, code: "goal" });
    }
    const route = img?.passes ?? [], p = route.at(-1), first = route[0];
    const end = p?.node ?? img?.producer ?? sink;
    const hasDecoded = !!(p && img?.decoder && !img.edges);
    goal(
      hasDecoded,
      end,
      "Decode the sampled latent",
      "The output has no sampled image.",
      "Trace a path from KSampler through VAE Decode to IMAGE. A sketch or an empty grid alone cannot complete this pass."
    );
    if (!hasDecoded) return goals2;
    goal(
      first.params.steps >= level.min,
      first.node,
      "At least " + level.min + " steps on the first pass",
      "Too few steps. Minimum " + level.min + ".",
      "Steps controls the number of iterations. More steps take longer and may change image quality.",
      "steps"
    );
    if (["img", "final", "mask"].includes(kind)) {
      const source = sourceFor(index);
      goal(
        p.origin === source,
        end,
        "Start with a latent from " + source,
        "The sampler did not receive the sketch.",
        "Trace Load Image through VAE Encode to latent_image. Check the filename and the source of the latent.",
        "latent_image"
      );
      if (kind !== "mask") goal(
        first.params.denoise >= 0.15 && first.params.denoise <= 0.75,
        first.node,
        "Keep the sketch composition",
        "Set denoise between 0.15 and 0.75.",
        "High noise can replace the composition. Too little noise leaves the sketch almost unchanged.",
        "denoise"
      );
      else goal(
        p.mask?.file === source && p.mask?.alpha && p.mask.meaningful,
        end,
        "Limit noise to the alpha mask",
        "The last pass is missing the window mask.",
        "Apply the mask to the sketch latent before sampling. Use VAE Encode (for Inpainting) or Set Latent Noise Mask.",
        "latent_image"
      );
    }
    if (kind === "lora" || kind === "final") {
      const name = styleFor(index);
      const role = !lo(p.model, name) ? "MODEL" : !p.positive.parts.every((e) => lo(e.clip, name)) ? "positive" : "negative";
      goal(
        modified(p, name),
        end,
        "Apply " + name + " to MODEL and CLIP",
        "LoRA did not reach " + role + ".",
        "In Load LoRA, check " + name + ", both strengths and both outputs. A direct checkpoint connection bypasses the update.",
        "model"
      );
    }
    if (kind === "control") {
      const poss = p.positive.controls.filter((c) => c.role === "positive" && c.strength > 0 && c.end > 1 - p.params.denoise && c.end > c.start);
      const neg = p.negative.controls.filter((c) => c.role === "negative" && c.strength > 0);
      const both = poss.filter((c) => neg.some((d) => d.model === c.model && d.image.file === c.image.file && d.end > 1 - p.params.denoise));
      const outline = both.some((c) => c.image.edges && assets[c.image.file]?.kind === "control" && neg.some((d) => d.image.file === c.image.file && d.image.edges));
      goal(
        both.length > 0,
        end,
        "Guide both conditions with ControlNet",
        "The sampler needs both ControlNet branches.",
        "Match the positive and negative outputs to the sampler. Check strength and the active interval.",
        "positive"
      );
      goal(
        outline,
        both[0]?.node || end,
        "Use the bridge edges",
        "ControlNet needs the bridge edge map.",
        "Use Detect Edges on the bridge study or load bridge-edges.png directly.",
        "image"
      );
    }
    if (kind === "upscale") {
      const before = route.at(-2);
      goal(
        route.length >= 2,
        end,
        "Run two KSampler passes in sequence",
        "Only one sampling pass reaches the output.",
        "Build the composition, then refine the larger latent. Feed the first result into the second pass.",
        "latent_image"
      );
      goal(
        before && p.scaledAfter === route.length - 1 && p.w >= before.w * 1.5 && p.h >= before.h * 1.5,
        p.upscale || end,
        "Scale both latent dimensions by at least 1.5\xD7",
        "Enlarge the latent before the second pass.",
        "Compare the first output size with the second input size. Use Upscale Latent or Upscale Latent By.",
        "scale_by"
      );
      goal(
        p.params.denoise <= 0.65,
        end,
        "Refine with denoise up to 0.65",
        "The second pass changes the composition too much.",
        "Reduce denoise to refine details while keeping the layout.",
        "denoise"
      );
    }
    return goals2;
  }
  function validate(g, level = 0, targets) {
    const errors = [], live = /* @__PURE__ */ new Set(), pending = /* @__PURE__ */ new Set(), order = [], records = /* @__PURE__ */ new Map(), lookups = /* @__PURE__ */ new Map();
    const fault = (node, why, extra = {}) => errors.push({ node, why, ...extra });
    const visiting = /* @__PURE__ */ new Set();
    function source(n, i, name, kind, optional) {
      const slot = n.inputs?.[i], link = slot && g.links.get(slot.link);
      const more = { i, kind, code: "missing", detail: explainMissing(n, name, kind) };
      const fail = () => {
        const why = "Missing " + kind + " \u2192 #" + n.id + " \xB7 " + name;
        fault(n, why, { ...more, source: byType(kind) });
      };
      if (!link) {
        if (!optional || slot?.link != null) fail();
        return;
      }
      if (link.hp <= 0) {
        fault(n, "Broken " + kind + " \u2192 #" + n.id + " \xB7 " + name, { ...more, code: "severed" });
        return;
      }
      const parent2 = g.getNodeById(link.origin_id);
      if (!parent2) {
        fail();
        return;
      }
      const out = parent2.outputs?.[link.origin_slot], decl = defs[parent2.type]?.out?.[link.origin_slot];
      const reroute = parent2.type === "Reroute";
      const exact = (v) => v === kind || v === "*" && (reroute || n.type === "Reroute");
      if (slot.link !== link.id || !exact(slot.type) && n.type !== "Reroute" || slot.name !== name || link.target_id !== n.id || link.target_slot !== i || !exact(link.type) || !out || !exact(out.type) || !reroute && decl !== kind || !out.links?.includes(link.id)) {
        fault(n, "Wrong link at " + name + ". Expected " + kind + ".", { ...more, code: "type" });
        return;
      }
      if (reroute) {
        if (visiting.has(parent2)) {
          fault(parent2, "Cycle in a reroute path.", { code: "cycle" });
          return;
        }
        if (parent2.mode || parent2.hp <= 0) {
          fault(parent2, "Reroute disabled or damaged.", { broken: parent2.hp <= 0 });
          return;
        }
        live.add(parent2);
        visiting.add(parent2);
        const ref = source(parent2, 0, parent2.inputs[0]?.name, kind, false);
        visiting.delete(parent2);
        return ref;
      }
      visit2(parent2);
      return { parent: parent2, index: link.origin_slot };
    }
    function visit2(n) {
      if (pending.has(n)) {
        fault(n, "Cycle detected. Disconnect the feedback link.", { code: "cycle", detail: "A node depends on its own result. Use another sampler for the next pass." });
        return;
      }
      if (live.has(n)) return;
      const d = defs[n.type];
      if (!d) {
        fault(n, "This node is outside the lesson library.", { code: "unsupported" });
        return;
      }
      live.add(n);
      pending.add(n);
      const args = values(n), sources = {};
      if (n.mode) fault(n, "Branch muted or bypassed.", { code: "mode", detail: "Enable the node or reroute the active branch." });
      if (n.hp <= 0 || n.properties?.pipeworkBroken) fault(n, "Node destroyed. Replace it and reconnect the ports.", { broken: true, code: "broken", detail: "At zero integrity this node stops passing data. The replacement has empty ports." });
      fields(n, args, fault);
      const expected = Object.entries(d.in || {});
      for (const [j, [name, kind]] of expected.entries()) {
        const slot = n.inputs?.findIndex((input) => input.name === name);
        const i = slot < 0 ? j : slot;
        const ref = source(n, i, name, kind, d.optional?.includes(name));
        if (ref) sources[name] = ref;
      }
      if (n.inputs?.some((s) => s.link != null && !Object.hasOwn(d.in || {}, s.name))) fault(n, "Disconnect the external widget input.", { detail: "Set the value on the node itself." });
      lookups.set(n, { n, args, sources });
      pending.delete(n);
      order.push(n);
    }
    const selected = targets?.length ? new Set(targets.map(String)) : null;
    const sinks = g.nodes.filter((n) => defs[n.type]?.sink && !n.mode && (!selected || selected.has(String(n.id))));
    if (selected && sinks.length !== selected.size) fault(null, "Selected output disabled or deleted.", { code: "sink", detail: "Select an active Save Image or Preview Image." });
    else if (!sinks.length) fault(null, "Add Save Image or Preview Image.", { code: "sink", detail: "Run starts at active outputs and checks each upstream connection." });
    sinks.forEach(visit2);
    const possible = errors.length === 0;
    if (possible) for (const n of order) {
      const { args, sources } = lookups.get(n), inputs = {};
      for (const [key, { parent: parent2, index }] of Object.entries(sources)) inputs[key] = records.get(parent2)?.outputs[index];
      if (Object.values(inputs).some((x2) => !x2)) break;
      const outputs = infer(n, inputs, args, fault);
      records.set(n, { n, args, inputs, outputs });
    }
    let goals2 = [], primary;
    if (!errors.length) {
      const grades = sinks.map((sink) => ({ sink, goals: objectives(records.get(sink)?.inputs.images, sink, level) }));
      const winner = grades.find((v) => v.goals.every((x2) => x2.pass)) || grades.sort((a, b) => b.goals.filter((x2) => x2.pass).length - a.goals.filter((x2) => x2.pass).length)[0];
      primary = winner.sink;
      goals2 = winner.goals;
      errors.push(...goals2.filter((v) => !v.pass));
    }
    const signature = JSON.stringify(order.map((n) => {
      const params = { ...lookups.get(n).args };
      const auto = n.widgets?.find((w) => w.name === "control_after_generate");
      if (auto && auto.value !== "fixed") delete params.seed;
      return [n.id, n.type, params, n.inputs.map((i) => i.link), Object.entries(lookups.get(n).sources).map(([field, s]) => [field, s.parent.id, s.index])];
    }));
    return { ok: !errors.length, errors, live, order, signature, sinks, records, lookups, goals: goals2, primary, targets };
  }

  // vendor/upstream/defaultGraph.ts
  var defaultGraph = {
    last_node_id: 9,
    last_link_id: 9,
    nodes: [
      {
        id: 7,
        type: "CLIPTextEncode",
        pos: [413, 389],
        size: [425.27801513671875, 180.6060791015625],
        flags: {},
        order: 3,
        mode: 0,
        inputs: [{ name: "clip", type: "CLIP", link: 5 }],
        outputs: [
          {
            name: "CONDITIONING",
            type: "CONDITIONING",
            links: [6],
            slot_index: 0
          }
        ],
        properties: {},
        widgets_values: ["text, watermark"]
      },
      {
        id: 6,
        type: "CLIPTextEncode",
        pos: [415, 186],
        size: [422.84503173828125, 164.31304931640625],
        flags: {},
        order: 2,
        mode: 0,
        inputs: [{ name: "clip", type: "CLIP", link: 3 }],
        outputs: [
          {
            name: "CONDITIONING",
            type: "CONDITIONING",
            links: [4],
            slot_index: 0
          }
        ],
        properties: {},
        widgets_values: [
          "beautiful scenery nature glass bottle landscape, , purple galaxy bottle,"
        ]
      },
      {
        id: 5,
        type: "EmptyLatentImage",
        pos: [473, 609],
        size: [315, 106],
        flags: {},
        order: 1,
        mode: 0,
        outputs: [{ name: "LATENT", type: "LATENT", links: [2], slot_index: 0 }],
        properties: {},
        widgets_values: [512, 512, 1]
      },
      {
        id: 3,
        type: "KSampler",
        pos: [863, 186],
        size: [315, 262],
        flags: {},
        order: 4,
        mode: 0,
        inputs: [
          { name: "model", type: "MODEL", link: 1 },
          { name: "positive", type: "CONDITIONING", link: 4 },
          { name: "negative", type: "CONDITIONING", link: 6 },
          { name: "latent_image", type: "LATENT", link: 2 }
        ],
        outputs: [{ name: "LATENT", type: "LATENT", links: [7], slot_index: 0 }],
        properties: {},
        widgets_values: [156680208700286, true, 20, 8, "euler", "normal", 1]
      },
      {
        id: 8,
        type: "VAEDecode",
        pos: [1209, 188],
        size: [210, 46],
        flags: {},
        order: 5,
        mode: 0,
        inputs: [
          { name: "samples", type: "LATENT", link: 7 },
          { name: "vae", type: "VAE", link: 8 }
        ],
        outputs: [{ name: "IMAGE", type: "IMAGE", links: [9], slot_index: 0 }],
        properties: {}
      },
      {
        id: 9,
        type: "SaveImage",
        pos: [1451, 189],
        size: [210, 26],
        flags: {},
        order: 6,
        mode: 0,
        inputs: [{ name: "images", type: "IMAGE", link: 9 }],
        properties: {}
      },
      {
        id: 4,
        type: "CheckpointLoaderSimple",
        pos: [26, 474],
        size: [315, 98],
        flags: {},
        order: 0,
        mode: 0,
        outputs: [
          { name: "MODEL", type: "MODEL", links: [1], slot_index: 0 },
          { name: "CLIP", type: "CLIP", links: [3, 5], slot_index: 1 },
          { name: "VAE", type: "VAE", links: [8], slot_index: 2 }
        ],
        properties: {
          models: [
            {
              name: "v1-5-pruned-emaonly-fp16.safetensors",
              url: "https://huggingface.co/Comfy-Org/stable-diffusion-v1-5-archive/resolve/main/v1-5-pruned-emaonly-fp16.safetensors",
              directory: "checkpoints"
            }
          ]
        },
        widgets_values: ["v1-5-pruned-emaonly-fp16.safetensors"]
      }
    ],
    links: [
      [1, 4, 0, 3, 0, "MODEL"],
      [2, 5, 0, 3, 3, "LATENT"],
      [3, 4, 1, 6, 0, "CLIP"],
      [4, 6, 0, 3, 1, "CONDITIONING"],
      [5, 4, 1, 7, 0, "CLIP"],
      [6, 7, 0, 3, 2, "CONDITIONING"],
      [7, 3, 0, 8, 0, "LATENT"],
      [8, 4, 2, 8, 1, "VAE"],
      [9, 8, 0, 9, 0, "IMAGE"]
    ],
    groups: [],
    config: {},
    extra: {
      ds: {
        offset: [0, 0],
        scale: 1
      }
    },
    version: 0.4
  };
  var defaultGraphJSON = JSON.stringify(defaultGraph);

  // src/scenario.js
  var basic = {
    4: [0, 218, 285, 100],
    6: [350, 62, 325, 157],
    7: [350, 298, 325, 145],
    5: [350, 526, 305, 106],
    3: [748, 147, 308, 268],
    8: [1132, 149, 215, 54],
    9: [1132, 305, 225, 183],
    10: [0, 448, 288, 238],
    11: [348, 536, 245, 80],
    12: [340, 178, 286, 136],
    13: [659, 526, 241, 74],
    14: [343, 653, 256, 96],
    15: [343, 499, 291, 70],
    16: [1109, 170, 243, 103],
    17: [1410, 131, 299, 268]
  };
  function plan(index) {
    const pos = { ...basic };
    const adv = levels[index].kind;
    if (["img", "mask"].includes(adv)) {
      pos[5] = [360, 738, 279, 105];
      pos[4] = [0, 163, 285, 100];
      pos[11] = [350, 535, 255, 109];
      if (adv === "mask") {
        pos[3] = [924, 141, 299, 268];
        pos[8] = [1303, 145, 221, 61];
        pos[9] = [1303, 301, 230, 202];
      }
    }
    if (["lora", "final"].includes(adv)) {
      pos[4] = [0, 173, 273, 102];
      pos[6] = [688, 52, 292, 147];
      pos[7] = [688, 283, 292, 147];
      pos[5] = [688, 541, 286, 105];
      pos[3] = [1055, 133, 296, 268];
      pos[8] = [1420, 142, 221, 61];
      pos[9] = [1420, 310, 229, 190];
      pos[11] = [672, 556, 260, 90];
      pos[10] = [248, 469, 292, 222];
    }
    if (adv === "control") {
      pos[4] = [0, 190, 273, 102];
      pos[6] = [346, 48, 282, 142];
      pos[7] = [346, 268, 282, 137];
      pos[5] = [739, 624, 248, 105];
      pos[3] = [1103, 194, 298, 269];
      pos[8] = [1470, 168, 224, 61];
      pos[9] = [1470, 360, 232, 193];
      pos[10] = [4, 500, 266, 233];
      pos[12] = [714, 205, 296, 190];
    }
    if (adv === "upscale") {
      pos[4] = [0, 212, 275, 100];
      pos[3] = [733, 130, 292, 268];
      pos[17] = [1393, 130, 291, 269];
      pos[16] = [1092, 129, 231, 141];
      pos[8] = [1418, 525, 229, 55];
      pos[9] = [1063, 511, 273, 182];
    }
    return pos;
  }
  function placement(type, nodes, level) {
    const layout = plan(level);
    const count = nodes.filter((n) => n.type === type).length;
    const hint = {
      CheckpointLoaderSimple: 4,
      CLIPTextEncode: count ? 7 : 6,
      EmptyLatentImage: 5,
      KSampler: count ? 17 : 3,
      VAEDecode: 8,
      SaveImage: 9,
      PreviewImage: 9,
      LoadImage: 10,
      VAEEncode: 11,
      VAEEncodeForInpaint: 11,
      LoraLoader: 12,
      SetLatentNoiseMask: 13,
      Canny: 14,
      ControlNetLoader: 15,
      ControlNetApplyAdvanced: 12,
      LatentUpscale: 16,
      LatentUpscaleBy: 16
    }[type];
    const def = defs[type];
    let [x2, y2, w, h] = layout[hint] || [...def.pos, ...def.size];
    if (type === "ControlNetApplyAdvanced" || type === "VAEEncodeForInpaint") {
      w = def.size[0];
      h = def.size[1];
    }
    const overlaps = (x3, y3) => nodes.some((n) => x3 < n.pos[0] + n.size[0] + 16 && x3 + w + 16 > n.pos[0] && y3 < n.pos[1] + n.size[1] + 42 && y3 + h + 42 > n.pos[1]);
    if (overlaps(x2, y2)) {
      const list2 = [];
      for (const n of nodes) {
        list2.push([n.pos[0] + n.size[0] + 54, n.pos[1]], [n.pos[0], n.pos[1] + n.size[1] + 72], [n.pos[0] - w - 54, n.pos[1]], [n.pos[0], n.pos[1] - h - 72]);
      }
      const candidates2 = list2.filter((pos) => !overlaps(...pos)).sort(([a, b], [c, d]) => Math.hypot(a - x2, b - y2) - Math.hypot(c - x2, d - y2));
      if (candidates2.length) [x2, y2] = candidates2[0];
    }
    return [x2, y2, w, h];
  }
  function preset(type, level, negative = false) {
    const base = defaults(type);
    if (type === "CLIPTextEncode") base.text = negative ? "blurry, noise, watermark, low quality" : levels[level].prompt;
    if (type === "CheckpointLoaderSimple") base.ckpt_name = checkpoints[level];
    if (type === "LoadImage" || type === "LoadImageMask") base.image = sourceFor(level);
    if (type === "LoraLoader") base.lora_name = styleFor(level);
    return base;
  }
  var serialize = (type, p) => {
    const widgets = Object.keys(defs[type].fields || {}).map((k) => p[k]);
    if (type === "KSampler") widgets.splice(1, 0, "fixed");
    return widgets;
  };
  function scenario(index, recall = false) {
    const g = structuredClone(defaultGraph), layout = plan(index), kind = levels[index].kind;
    g.extra.pipework = { index, recall };
    if (recall) {
      g.nodes = [];
      g.links = [];
      return g;
    }
    const node = (id2) => g.nodes.find((n) => n.id === id2);
    const set = (id2, fields2 = {}) => {
      const n = node(id2);
      const [x2, y2, w, h] = layout[id2];
      n.pos = [x2, y2];
      n.size = [w, h];
      n.properties = {};
      n.widgets_values = serialize(n.type, { ...preset(n.type, index, id2 === 7), ...fields2 });
      return n;
    };
    const add = (id2, type, fields2 = {}) => {
      const d = defs[type];
      const inputs = Object.entries(d.in || {}).map(([name, type2]) => ({ name, type: type2, link: null }));
      const outputs = (d.out || []).map((type2, slot_index) => ({ name: d.names?.[slot_index] || type2, type: type2, slot_index, links: [] }));
      g.nodes.push({ id: id2, type, flags: {}, order: g.nodes.length, mode: 0, inputs, outputs, properties: {} });
      g.last_node_id = Math.max(id2, g.last_node_id);
      return set(id2, fields2);
    };
    const drop = (...ids) => {
      g.nodes = g.nodes.filter((n) => !ids.includes(n.id));
    };
    const disconnect = (id2, i) => {
      g.links = g.links.filter(([, a, b, c, d]) => !(c === id2 && d === i));
    };
    const connect = (a, i, b, j) => {
      disconnect(b, j);
      g.links.push([++g.last_link_id, a, i, b, j, node(a).outputs[i].type]);
    };
    for (const n of g.nodes) set(n.id);
    if (kind === "text") disconnect(9, 0);
    if (kind === "conditioning") {
      drop(7);
      set(3, { steps: 6 });
    }
    if (kind === "decode") {
      node(8).properties.pipeworkBroken = true;
      set(5, { width: 771 });
    }
    if (kind === "img") {
      add(10, "LoadImage");
    }
    if (kind === "lora") {
      add(12, "LoraLoader", { strength_clip: 0 });
      connect(4, 0, 12, 0);
      connect(12, 0, 3, 0);
      disconnect(7, 0);
    }
    if (kind === "mask") {
      drop(5);
      add(10, "LoadImage");
      add(11, "VAEEncode");
      connect(10, 0, 11, 0);
      connect(4, 2, 11, 1);
      connect(11, 0, 3, 3);
      set(3, { denoise: 0.87 });
    }
    if (kind === "control") {
      add(10, "LoadImage");
      add(15, "ControlNetLoader");
      add(12, "ControlNetApplyAdvanced", { start_percent: 0.8, end_percent: 0.6 });
      connect(6, 0, 12, 0);
      connect(7, 0, 12, 1);
      connect(15, 0, 12, 2);
      connect(10, 0, 12, 3);
      connect(12, 0, 3, 1);
    }
    if (kind === "upscale") {
      set(5, { width: 512, height: 320 });
      add(17, "KSampler", { seed: 9123, steps: 14 });
      connect(4, 0, 17, 0);
      connect(6, 0, 17, 1);
      connect(3, 0, 17, 3);
      connect(17, 0, 8, 0);
    }
    if (kind === "final") {
      drop(3, 5, 6, 7, 8);
      add(10, "LoadImage");
    }
    g.links = g.links.filter(([, a, , b]) => node(a) && node(b));
    for (const n of g.nodes) {
      for (const input of n.inputs || []) input.link = null;
      for (const out of n.outputs || []) out.links = [];
    }
    for (const [lid, a, i, b, j] of g.links) {
      node(a).outputs[i].links.push(lid);
      node(b).inputs[j].link = lid;
    }
    return g;
  }

  // src/panels.js
  var $ = (s) => document.querySelector(s);
  var num = (x2) => String(x2).padStart(2, "0");
  var label = (n) => "#" + n.id + " " + (n.title || n.type);
  var goals = [
    "Connect IMAGE to an output",
    "Separate the prompts and use at least 12 steps",
    "Restore the decoder and fix the latent size",
    "Keep the sketch with denoise at 0.15\u20130.75",
    "Apply woodcut to MODEL and CLIP",
    "Mask the observatory window",
    "Guide both prompts with the bridge edges",
    "Enlarge the latent 1.5\xD7 between two passes",
    "Use the sketch, LoRA and denoise at 0.15\u20130.75"
  ];
  var summary = (n, index) => {
    const raw = values(n), tag = n.type === "CLIPTextEncode" ? String(raw.text ?? "").trim().slice(0, 30) : "";
    return label(n) + (tag ? " \xB7 " + tag : "");
  };
  function panels(api) {
    const { root, dialog, view, mgr, change, check, swarm, won, load, position, focus } = api;
    function show(title, html, mode, focusSelector) {
      const wasOpen = dialog.open;
      dialog.dataset.panel = mode;
      dialog.innerHTML = '<header><b id="pw-heading"></b><button aria-label="Close" class="pw-close"><i class="pi pi-times"></i></button></header>' + html;
      $("#pw-heading").textContent = title;
      dialog.setAttribute("aria-labelledby", "pw-heading");
      dialog.querySelector(".pw-close").onclick = () => dialog.close();
      if (!wasOpen) dialog.showModal();
      const target = focusSelector ? $(focusSelector) : dialog.querySelector(".pw-close");
      target?.focus({ preventScroll: true });
      dialog.scrollTop = 0;
    }
    function result(record, report) {
      const image = report.records.get(report.primary).inputs.images;
      const name = values(report.primary).filename_prefix;
      const last = image.passes.at(-1), s = last.params;
      const file = name ? name + "_" + String(record.number).padStart(5, "0") + ".png" : "Preview Image";
      const i = api.level;
      show(levels[i].name, `
      <img src="./art/${levels[i].art}.png" alt="${levels[i].name}">
      <p id="pw-file"></p>
      <footer><button id="pw-report"><i class="mdi mdi-vector-polyline"></i>Trace</button>
      <button id="pw-repeat">Retry</button>
      <button id="pw-next" class="pw-primary">${i === levels.length - 1 ? "Replay" : "Next"} <i class="pi pi-arrow-right"></i></button></footer>`, "result", "#pw-next");
      $("#pw-file").textContent = file + " \xB7 " + image.w + " \xD7 " + image.h + " \xB7 " + s.sampler_name + " \xB7 " + s.steps + " steps";
      $("#pw-next").onclick = () => i === levels.length - 1 ? load(0, false) : load(i + 1);
      $("#pw-repeat").onclick = () => load(i, api.recall);
      $("#pw-report").onclick = () => {
        dialog.close();
        api.openTrace();
      };
    }
    function pause() {
      const fullscreen = window === window.top && document.fullscreenEnabled;
      show("Paused", `
      <p><strong>${levels[api.level].name}</strong></p>
      <label class="pw-theme">Theme<select id="pw-theme">
        <option value="auto">System</option><option value="light">Light</option><option value="dark">Dark</option>
        ${api.theme.mode === "custom" ? '<option value="custom" disabled>Custom palette</option>' : ""}
      </select></label>
      <div class="pw-options">
      <button id="pw-restart"><i class="pi pi-refresh"></i>Restart lesson</button>
      <button id="pw-recall"><i class="mdi mdi-file-outline"></i>Start empty</button>
      <button id="pw-mode"><i class="mdi mdi-bug-outline"></i>${swarm.quiet ? "Enable attacks" : "Disable attacks"}</button>
      <button id="pw-help"><i class="pi pi-question-circle"></i>Help</button>
      ${fullscreen ? '<button id="pw-fullscreen"><i class="mdi mdi-fullscreen"></i>' + (document.fullscreenElement ? "Exit fullscreen" : "Fullscreen") + "</button>" : ""}
      </div>
      <footer><button id="pw-open-editor">Nodes and links</button><button id="pw-back" class="pw-primary">Resume</button></footer>`, "pause", "#pw-back");
      $("#pw-theme").value = api.theme.mode;
      $("#pw-theme").onchange = (e) => api.theme.choose(e.target.value);
      $("#pw-restart").onclick = () => load(api.level, false);
      $("#pw-recall").onclick = () => load(api.level, true);
      $("#pw-help").onclick = () => help(true);
      if (fullscreen) $("#pw-fullscreen").onclick = async () => {
        try {
          if (document.fullscreenElement) await document.exitFullscreen();
          else await document.documentElement.requestFullscreen();
          dialog.close();
        } catch {
          $("#pw-fullscreen").textContent = "Fullscreen unavailable";
          $("#pw-fullscreen").disabled = true;
        }
      };
      $("#pw-open-editor").onclick = () => inspect();
      $("#pw-mode").onclick = () => {
        api.setQuiet(!swarm.quiet);
        dialog.close();
      };
      $("#pw-back").onclick = () => dialog.close();
    }
    function help(returnToPause = false) {
      show("Help", `
      <div class="pw-guidebook">
        <h3>Workflow</h3>
        <dl>
          <dt>Lessons</dt><dd>Pick a scene in Lessons. Use the target to find a missing input.</dd>
          <dt>Connect</dt><dd>Drag between matching ports or use <kbd>I</kbd> to edit connections.</dd>
          <dt>Add a node</dt><dd>Double-click empty space to search. <kbd>N</kbd> opens the library.</dd>
          <dt>Navigate</dt><dd>Drag to pan. Scroll or pinch to zoom. <kbd>.</kbd> fits the graph.</dd>
          ${api.player.embedded ? "<dt>Exit</dt><dd>Press <kbd>Esc</kbd> or choose Exit to return to the page. Play resumes here.</dd>" : ""}
          <dt>Run</dt><dd><kbd>Ctrl</kbd> + <kbd>Enter</kbd> checks outputs. Trace shows the data at each node.</dd>
        </dl>
        <h3>Damage and repair</h3>
        <dl>
          <dt>Squash</dt><dd>Tap a bug. <kbd>X</kbd> protects the weakest part under attack. Use <kbd>P</kbd> to pause or disable attacks.</dd>
          <dt>Recover</dt><dd>Drag a node away to break a grip. Healing starts five seconds after the last bite.</dd>
          <dt>At 0%</dt><dd>Rewire a cut link. Replace a destroyed node with <kbd>I</kbd> or right-click, then reconnect it.</dd>
        </dl>
        <h3>Keep a workflow</h3>
        <p>${api.player.embedded ? "Play resumes this board. Open standalone starts the lesson over." : "This tab keeps lesson edits. Shared links start fresh."} Graph \u2192 Save As keeps a local copy. <kbd>W</kbd> reopens it. Export saves JSON.</p>
        <details id="pw-about-game"><summary>About Pipework</summary>
          <p>Pipework ${about.release}</p><p>${about.description}</p>
          <p>${about.copyright}</p>
          <div class="pw-notices">${about.links.map((e) => '<a href="' + e.url + '" ' + (e.url.endsWith(".zip") ? "download" : 'target="_blank" rel="noopener"') + ">" + e.label + "</a>").join("")}</div>
        </details>
      </div>
      <footer><button id="pw-help-back">${returnToPause ? "Back" : "Close"}</button></footer>`, "help");
      $("#pw-help-back").onclick = () => returnToPause ? pause() : dialog.close();
    }
    function create(type, old) {
      const g = api.graph;
      const negative = type === "CLIPTextEncode" && g.nodes.some((n2) => n2 !== old && n2.type === type);
      let [x2, y2, w, h] = placement(type, g.nodes.filter((n2) => n2 !== old), api.level);
      if (old) {
        [x2, y2] = old.pos;
        [w, h] = old.size;
      }
      const n = LiteGraph.createNode(type);
      const vals = old ? Object.fromEntries((old.widgets ?? []).map((field) => [field.name, field.value])) : preset(type, api.level, negative);
      change(() => {
        if (old) g.remove(old);
        n.pos = [x2, y2];
        n.size = [w, h];
        g.add(n);
        for (const field of n.widgets || []) {
          if (Object.hasOwn(vals, field.name)) field.value = vals[field.name];
          else if (field.name === "control_after_generate") field.value = "fixed";
        }
      });
      view.selectNode(n);
      swarm.engage();
      return n;
    }
    function inspect(n, focusSelector) {
      const g = api.graph;
      const v = check();
      const selected = Object.values(view.selected_nodes || {}).find((node) => g.nodes.includes(node));
      n ??= selected ?? v.errors[0]?.node ?? g.nodes[0];
      if (n && !g.nodes.includes(n)) n = g.nodes[0];
      show("Nodes and links", `
      <div id="pw-editor">
        <label>Node <select id="pw-node"></select></label>
        <div id="pw-about"></div>
        <div id="pw-inputs"></div><div id="pw-widgets"></div>
        <div id="pw-diagnostic" role="status"></div>
        <div class="pw-actions"><button id="pw-show">Locate</button><button id="pw-replace">Replace</button><button id="pw-remove">Delete</button></div>
        <label>Add <select id="pw-types"></select></label>
        <footer><button id="pw-add">Create</button><button id="pw-done" class="pw-primary">Done</button></footer>
      </div>`, "editor");
      const select = $("#pw-node");
      for (const node of g.nodes) select.add(new Option(summary(node), node.id));
      select.onchange = () => inspect(g.getNodeById(+select.value), "#pw-node");
      for (const [key, d] of Object.entries(defs)) $("#pw-types").add(new Option(d.name, key));
      $("#pw-add").onclick = () => inspect(create($("#pw-types").value), "#pw-node");
      $("#pw-done").onclick = () => {
        dialog.close();
        swarm.engage();
        if (innerWidth < 800 && n && api.level !== 0) position(n);
      };
      for (const key of ["#pw-show", "#pw-remove", "#pw-replace"]) $(key).disabled = !n;
      if (!n) {
        $("#pw-types").focus();
        return;
      }
      select.value = n.id;
      $("#pw-show").onclick = () => {
        dialog.close();
        position(n);
        view.selectNode(n);
      };
      $("#pw-remove").onclick = () => {
        change(() => g.remove(n));
        inspect(g.nodes[0], "#pw-node");
      };
      $("#pw-replace").disabled = !defs[n.type];
      $("#pw-replace").onclick = () => inspect(create(n.type, n), "#pw-node");
      const about2 = $("#pw-about");
      if (n.hp < 100) {
        const warning = document.createElement("span");
        warning.textContent = n.hp === 0 ? "Node destroyed" : "Integrity " + Math.ceil(n.hp) + "%";
        about2.append(warning);
      }
      const tip = document.createElement("details");
      const title = document.createElement("summary");
      title.textContent = "Node function";
      tip.append(title, defs[n.type]?.help || n.type);
      about2.append(tip);
      function report() {
        const e = check().errors.find((e2) => e2.node === n);
        const msg = $("#pw-diagnostic");
        msg.replaceChildren();
        if (!e) return;
        msg.textContent = e.why;
        if (e.detail) {
          const d = document.createElement("details");
          const s = document.createElement("summary");
          s.textContent = "Why this matters";
          d.append(s, e.detail);
          msg.append(d);
        }
      }
      function field(parent2, name, control) {
        const row2 = document.createElement("label");
        row2.append(name, control);
        $(parent2).append(row2);
      }
      n.inputs.forEach((s, i) => {
        if (s.widget) return;
        const list2 = document.createElement("select");
        list2.dataset.input = s.name;
        list2.add(new Option("Not connected", ""));
        const link = g.links.get(s.link);
        for (const src of g.nodes) if (src !== n) src.outputs.forEach((out, j) => {
          if (out.type !== s.type) return;
          const current = link?.origin_id === src.id && link?.origin_slot === j;
          const name = label(src) + " \xB7 " + out.name + (src.type === "CLIPTextEncode" ? " \xB7 " + String(values(src).text).slice(0, 24) : "");
          list2.add(new Option(name, src.id + "/" + j, false, current));
        });
        list2.onchange = () => {
          change(() => {
            if (!list2.value) n.disconnectInput(i);
            else {
              const [id2, j] = list2.value.split("/").map(Number);
              g.getNodeById(id2).connect(j, n, i);
            }
          });
          report();
        };
        field("#pw-inputs", s.name + " \xB7 " + s.type, list2);
      });
      for (const w of n.widgets || []) {
        const f = defs[n.type]?.fields?.[w.name];
        if (!f) continue;
        const input = document.createElement(f.options ? "select" : f.lines > 1 ? "textarea" : "input");
        input.dataset.widget = w.name;
        if (f.options) for (const o of f.options) input.add(new Option(o, o));
        if (f.min != null) Object.assign(input, { type: "number", step: f.step, min: f.min, max: f.max });
        input.value = w.value;
        input.onchange = () => {
          change(() => {
            w.value = f.min == null ? input.value : Number(input.value);
            w.callback?.(w.value, view, n);
          });
          report();
        };
        field("#pw-widgets", w.name, input);
      }
      report();
      if (focusSelector) $(focusSelector)?.focus({ preventScroll: true });
    }
    function lessonTab(container) {
      const panel = document.createElement("div");
      const highlight = api.level;
      const l = levels[highlight];
      panel.id = "pw-lessons";
      panel.lang = "en";
      panel.innerHTML = `<h2>Lessons</h2>
      <div class="pw-course">${levels.map((entry, i) => '<button data-lesson="' + i + '" ' + (i === highlight ? 'aria-current="step"' : "") + "><span>" + num(i + 1) + "</span>" + entry.name + (won.has(i) ? '<i class="pi pi-check"></i>' : "") + "</button>").join("")}</div>
      <section><strong>${l.skill}</strong><p>${l.task}</p>
      <details><summary>How it works</summary><p>${l.lesson}</p></details>
      <details><summary>Check yourself</summary><p>${l.check}</p>
        <details><summary>Answer</summary><p>${l.answer}</p></details></details>
      <div class="pw-row"><button id="pw-manage">Nodes and links</button><button id="pw-fresh">Start empty</button></div></section>`;
      container.replaceChildren(panel);
      const close = () => mgr.sidebarTab.activeSidebarTabId = null;
      panel.querySelectorAll("[data-lesson]").forEach((b) => b.onclick = () => {
        close();
        if (+b.dataset.lesson !== api.level) load(+b.dataset.lesson);
      });
      panel.querySelector("#pw-manage").onclick = () => {
        close();
        inspect();
      };
      panel.querySelector("#pw-fresh").onclick = () => {
        close();
        load(api.level, true);
      };
    }
    function hint() {
      const e = check().errors[0], l = levels[api.level];
      show(l.name, `<p>${l.task}</p><p id="pw-issue"></p>
      <p id="pw-cause"></p><details><summary>How it works</summary><p>${l.lesson}</p></details>
      <footer><button id="pw-hint-edit">Nodes and links</button>
      <button id="pw-hint-aim" class="pw-primary">${e?.node ? "Locate" : "Back to graph"}</button></footer>`, "hint");
      $("#pw-issue").textContent = e?.why || "";
      $("#pw-cause").textContent = e?.detail || "";
      $("#pw-hint-edit").onclick = () => inspect(e?.node);
      $("#pw-hint-aim").onclick = () => {
        dialog.close();
        if (e?.node) focus();
      };
    }
    function replaceBroken(n) {
      if (n && api.graph.nodes.includes(n) && !n.hp && defs[n.type]) inspect(create(n.type, n));
    }
    return { inspect, help, pause, hint, result, lessonTab, replaceBroken };
  }

  // src/swarm.js
  var clamp3 = (a, b, c) => Math.min(c, Math.max(a, b));
  var turn = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  var distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  var rand = (a, b) => a + (b - a) * Math.random();
  var coords = (x2, y2) => ({ x: x2, y: y2 });
  var Swarm = class {
    constructor(canvas, ds, events) {
      this.canvas = canvas;
      this.c = canvas.getContext("2d");
      this.ds = ds;
      this.events = events;
      this.clearAreas = [];
      const motion = matchMedia("(prefers-reduced-motion: reduce)");
      this.quiet = false;
      this.reduced = motion.matches;
      motion.addEventListener("change", () => {
        this.reduced = motion.matches;
        if (this.reduced) this.parts.length = 0;
        if (this.g) this.render();
      });
      this.low = navigator.hardwareConcurrency <= 2;
    }
    resize() {
      const d = this.ratio = Math.min(devicePixelRatio || 1, this.low ? 1 : 1.75);
      const w = Math.round(this.canvas.clientWidth * d), h = Math.round(this.canvas.clientHeight * d);
      if (!w || !h) return;
      if (this.canvas.width !== w) this.canvas.width = w;
      if (this.canvas.height !== h) this.canvas.height = h;
      this.render();
    }
    reset(g, level) {
      this.g = g;
      this.level = level;
      this.spec = levels[level];
      this.clock = 0;
      this.start = null;
      this.safeUntil = this.regroupUntil = 0;
      this.bugs = [];
      this.remains = [];
      this.parts = [];
      this.score = 0;
      this.serial = 0;
      this.next = 0;
      this.pointer = null;
      this.map = /* @__PURE__ */ new Map();
      this.severed = [];
      this.repaired = [];
      this.damaged = false;
      if (!this.quiet) {
        this.spawn(false, 749, 15);
        this.spawn(true, 554, 477);
      }
      this.resize();
    }
    wirePaths() {
      this.damaged = this.g.nodes.some((n) => n.hp < 100);
      for (const l of this.map.keys()) if (this.g.links.get(l.id) !== l) this.map.delete(l);
      if (this.severed.length) this.severed = this.severed.filter((end) => {
        const { node, slot } = end;
        const input = node.inputs?.[slot];
        if (!input || !this.g.nodes.includes(node)) return false;
        const link = this.g.links.get(input.link);
        if (!link || link.type !== input.type || !this.g.getNodeById(link.origin_id)) return true;
        this.repaired.push({ node, slot, at: this.clock });
        this.events.message(input.type + " reconnected to #" + node.id);
        return false;
      });
      for (const l of this.g.links.values()) {
        l.hp ??= 100;
        l.lastHit ??= -Infinity;
        if (l.hp < 100) this.damaged = true;
        const [x2, y2] = l._pos;
        if (!x2 && !y2 || this.g.nodes.some((n) => x2 > n.pos[0] && x2 < n.pos[0] + n.size[0] && y2 > n.pos[1] - 30 && y2 < n.pos[1] + n.size[1])) {
          this.map.delete(l);
          continue;
        }
        const current = this.map.get(l);
        if (!current) this.map.set(l, { spot: coords(x2, y2) });
        else {
          current.spot.x = x2;
          current.spot.y = y2;
        }
      }
    }
    setQuiet(v) {
      this.quiet = v;
      this.bugs.length = 0;
      this.remains.length = 0;
      this.parts.length = 0;
      if (!v) {
        this.spawn(false, 749, 15);
        this.spawn(true, 554, 477);
      }
      this.start = null;
      this.next = 0;
      this.safeUntil = this.regroupUntil = 0;
      this.render();
    }
    engage() {
      if (this.start === null && !this.quiet) {
        this.start = this.clock;
        this.safeUntil = this.clock + this.spec.delay;
        this.next = this.clock + this.spec.first;
      }
    }
    get countdown() {
      return this.start === null ? null : Math.ceil((this.bugs.length ? this.safeUntil : this.next) - this.clock);
    }
    get priority() {
      let urgent;
      for (const b of this.bugs) if (b.contact && (!urgent || b.target.hp < urgent.target.hp)) urgent = b;
      return urgent;
    }
    spawn(bed, x2, y2, arrival = false) {
      const id2 = this.serial++;
      const nodeMeal = bed || (arrival ? id2 % 3 === 0 : [3, 6].includes(this.level));
      const b = {
        x: x2,
        y: y2,
        id: id2,
        bed,
        nodeMeal,
        arrival,
        alate: !bed && (this.level + id2) % 3 !== 1,
        size: bed ? 1.08 : id2 === 0 ? 1 : 0.87 + rand(0, 0.23),
        base: coords(x2, y2),
        phase: id2,
        angle: bed ? -0.55 : 2.9,
        target: null,
        contact: false,
        action: "scout",
        rest: 0,
        turn: 0
      };
      this.bugs.push(b);
      return b;
    }
    arrive() {
      const { scale, offset: offset2 } = this.ds;
      const w = this.canvas.width / this.ratio, h = this.canvas.height / this.ratio;
      if (!w || !h) return false;
      const bed = this.bugs.some((b2) => !b2.bed) && (!this.bugs.some((b2) => b2.bed) || this.serial % 2 === 1);
      const rail = this.events.rail?.() ?? 0;
      const span = w - rail;
      if (span <= 0) return false;
      const inset = Math.min(span * 0.26, Math.max(32, (bed ? 32 : 57) * scale));
      const left = Math.random() < 0.5;
      let best, space = -1;
      for (let i = 0; i < 10; i++) {
        const side = i % 2 === 0 ? left : !left;
        const margin = i < 8 ? inset : span * 0.34;
        const x2 = (side ? rail + margin : w - margin) / scale - offset2[0];
        const y2 = h * (i < 8 ? 0.23 + 0.13 * Math.floor(i / 2) + rand(0, 0.1) : 0.45) / scale - offset2[1];
        if (this.events.covered?.(x2, y2, true)) continue;
        const gap = Math.min(...this.bugs.map((b2) => distance(b2, { x: x2, y: y2 })));
        if (gap > space) {
          best = { x: x2, y: y2, side };
          space = gap;
        }
        if (gap > 165) break;
      }
      if (!best) return false;
      const b = this.spawn(bed, best.x, best.y, true);
      b.angle = best.side ? 0 : Math.PI;
      b.base.x += (best.side ? 1 : -1) * Math.min(span * 0.34 / scale, bed ? 85 : 150);
      b.rest = this.clock + 2;
      return true;
    }
    visible(x2, y2, pad = 0) {
      if (!this.ds) return true;
      const { scale, offset: offset2 } = this.ds;
      x2 = (x2 + offset2[0]) * scale;
      y2 = (y2 + offset2[1]) * scale;
      return x2 > pad && y2 > pad && x2 < this.canvas.width / this.ratio - pad && y2 < this.canvas.height / this.ratio - pad;
    }
    pick(b) {
      if (this.clock < this.regroupUntil) {
        b.rest = this.regroupUntil;
        return;
      }
      const node = b.nodeMeal ?? b.bed;
      const hunting = this.bugs.filter((v) => v.target);
      const same2 = hunting.filter((v) => (v.nodeMeal ?? v.bed) === node).length;
      const limit = this.level === 0 && b.arrival ? 1 : 3;
      if (same2 >= (this.level < 6 ? 1 : 2) || hunting.length >= limit) {
        b.rest = this.clock + 0.5;
        return;
      }
      const busy = new Set(hunting.map((v) => v.target));
      let best = Infinity;
      for (const n of node ? this.g.nodes : this.map.keys()) {
        if (!(n.hp > 0) || busy.has(n) || n.flags?.collapsed) continue;
        const site = node ? biteSite(n) : null;
        const edge = node ? site?.x ?? Math.round(n.size[0] * rand(0.4, 0.65)) : null;
        const p = node ? bitePoint(n, edge, true, site?.side) : this.map.get(n).spot;
        const direction = node ? (site?.side === "left" ? 0 : -Math.PI / 2) + rand(-0.25, 0.25) : Math.atan2(p.y - b.y, p.x - b.x);
        const dx = reach(b) * Math.cos(direction), dy = reach(b) * Math.sin(direction);
        if (!this.visible(p.x, p.y, 14) || !this.visible(p.x - dx * 1.72, p.y - dy * 1.72, 10)) continue;
        if (this.events.covered?.(p.x - dx, p.y - dy)) continue;
        const favoured = n.type === (node ? this.spec?.edge : this.spec?.wire);
        const score = (distance(p, b) + 65) * (this.events.live(n) ? 1 : 2.1) * (favoured ? 0.23 : 1) * rand(0.94, 1.06);
        if (score >= best) continue;
        best = score;
        b.target = n;
        b.edge = edge;
        b.side = site?.side;
        b.facing = direction;
      }
      if (b.target) {
        b.action = "seek";
        b.approach = node;
        b.grip = null;
        b.lastBite = void 0;
      } else b.rest = this.clock + 0.55;
    }
    goal(b) {
      const n = b.target;
      if (!n || n.hp <= 0) return null;
      if (!(b.nodeMeal ?? b.bed)) {
        if (this.g && this.g.links.get(n.id) !== n) return null;
        const spot = this.map.get(n)?.spot;
        if (spot && n._pos) {
          spot.x = n._pos[0];
          spot.y = n._pos[1];
        }
        return spot;
      }
      if (!this.g.nodes.includes(n) || n.flags?.collapsed) return null;
      return bitePoint(n, b.edge, true, b.side);
    }
    dust(x2, y2, bed, amount, speed) {
      if (this.reduced) return;
      for (let i = 0; i < amount; i++) {
        const a = rand(0, 6.28), v = rand(0.25, 1) * speed;
        this.parts.push({
          x: x2,
          y: y2,
          dx: v * Math.cos(a),
          dy: v * Math.sin(a) - 15,
          life: rand(0.2, 0.61),
          r: rand(1.05, 3.6),
          spin: rand(-12, 12),
          angle: a,
          color: bed ? ["#c8a576", "#64432d", "#ebd6ac"][i % 3] : ["#f5ba66", "#b96a2f", "#ffe790"][i % 3]
        });
      }
    }
    hit(x2, y2, touch = false) {
      const threshold = (touch ? 30 : 19) / this.ds.scale;
      return this.bugs.filter((b) => footprint(b, x2, y2, threshold)).sort((a, b) => distance(a, { x: x2, y: y2 }) - distance(b, { x: x2, y: y2 }))[0];
    }
    squash(b, point) {
      const index = this.bugs.indexOf(b);
      if (index < 0) return;
      this.engage();
      this.bugs.splice(index, 1);
      this.score++;
      const side = point ? (point.y - b.y) * Math.cos(b.angle) - (point.x - b.x) * Math.sin(b.angle) : 0;
      const impact = Math.abs(side) > 1 ? -Math.sign(side) : b.id % 2 ? 1 : -1;
      this.remains.push({ ...b, impact, contact: false, at: this.clock });
      this.dust(b.x, b.y, true, b.bed ? 7 : 11, b.bed ? 99 : 152);
      const saved = b.contact && b.target.hp < 100;
      if (saved) this.regroupUntil = this.clock + 16;
      for (const other of this.bugs) if (distance(other, b) < 135 && this.start !== null) this.release(other, 0.78);
      if (!this.bugs.length) {
        this.safeUntil = Math.max(this.safeUntil, this.clock + (saved ? 16 : 10));
        this.next = this.clock + this.spec.first;
      } else if (this.bugs.length === this.spec.limit - 1) this.next = this.clock + this.spec.first;
      else this.next = clamp3(this.next, this.clock + 1.5, this.clock + this.spec.first);
      const part = saved ? b.nodeMeal ?? b.bed ? b.target.title : b.target.type : "";
      this.events.message(saved ? part + " saved \xB7 " + Math.ceil(b.target.hp) + "%" : b.bed ? "Bedbug squashed" : "Roach squashed", false, 1.7);
      this.render();
    }
    release(b, delay) {
      b.target = null;
      b.contact = false;
      b.grip = null;
      b.action = "withdraw";
      b.rest = Math.max(b.rest || 0, this.clock + delay);
      b.retreat = this.clock + 0.36;
      b.base = coords(b.x - Math.cos(b.angle) * 55, b.y - Math.sin(b.angle) * 55);
    }
    bite(b, m) {
      const n = b.target, node = b.nodeMeal ?? b.bed;
      b.lastBite = this.clock;
      b.action = "bite";
      n.hp = Math.max(0, n.hp - (node ? 18 : 20));
      n.lastHit = this.clock;
      this.damaged = true;
      this.dust(m.x, m.y, node, 5, 63);
      if (node) {
        if (!n.scars.length) n.scars.push({ x: b.edge, side: b.side, y: n.size[1], r: 0 });
        n.scars[0].r = (100 - n.hp) * 0.24 + 4;
        this.events.scar(n);
      } else this.events.fray(n, this.map.get(n));
      if (!n.hp) {
        if (!node) {
          const node2 = this.g.getNodeById(n.target_id);
          if (node2) this.severed.push({ node: node2, slot: n.target_slot, origin: this.g.getNodeById(n.origin_id), out: n.origin_slot, type: n.type });
        }
        const rest = 14.5 - this.level * 0.55;
        this.regroupUntil = Math.max(this.regroupUntil, this.clock + rest);
        this.release(b, rest);
        this.events.failure(n, node);
      }
    }
    advance(b, dt) {
      const t = this.clock;
      let m = this.goal(b);
      if (b.target && !m) this.release(b, 0.65);
      const node = b.nodeMeal ?? b.bed;
      if (!m && this.start != null && t >= b.rest && t >= this.safeUntil - (node ? 3.5 : 1.55)) {
        this.pick(b);
        m = this.goal(b);
      }
      const pace = (b.bed ? 65 : 143) * (1 + Math.min(0.24, 0.045 * this.level));
      const gap = reach(b);
      if (t < b.retreat) {
        const step2 = pace * dt * 0.65;
        b.x -= Math.cos(b.angle) * step2;
        b.y -= Math.sin(b.angle) * step2;
        b.phase += step2 * (b.bed ? 0.49 : 0.234);
        return;
      }
      let goal;
      if (m) {
        const n = b.target;
        const x2 = node ? n.pos[0] : m.x, y2 = node ? n.pos[1] + (b.side === "left" ? 0 : n.size[1]) : m.y;
        if (b.grip && Math.hypot(x2 - b.grip.x, y2 - b.grip.y) > 9 || !this.visible(m.x, m.y, -18)) {
          this.release(b, 0.64);
          return;
        }
        b.facing ??= Math.atan2(m.y - b.y, m.x - b.x);
        const co = Math.cos(b.facing), si = Math.sin(b.facing);
        const safe = this.start == null ? 0 : this.safeUntil + (node ? 0 : 1.15);
        const probing = !b.contact && t < safe - (node ? 0.9 : 0.73);
        const span = gap + (probing ? b.bed ? 10 : 21 : 0);
        const tx = m.x - co * span, ty = m.y - si * span;
        const diff = Math.hypot(tx - b.x, ty - b.y);
        if (b.approach && (b.side === "left" ? b.x < tx - 6 && Math.abs(ty - b.y) < 32 : b.y > ty + 6 && Math.abs(tx - b.x) < 32)) b.approach = false;
        if (b.approach) {
          goal = coords(tx - co * 23, ty - si * 23);
          if (distance(goal, b) < 4) b.approach = false;
        } else if (b.contact || diff < 3) {
          const angle = turn(b.facing - (b.angle ?? b.facing));
          b.angle = (b.angle ?? b.facing) + clamp3(angle, -dt * 9, dt * 9);
          const step2 = Math.min(diff, pace * dt);
          if (diff > 0) {
            b.x += (tx - b.x) * step2 / diff;
            b.y += (ty - b.y) * step2 / diff;
            b.phase += step2 * 0.27;
          }
          if (!b.contact && (Math.abs(angle) > 0.075 || diff - step2 > 0.6)) return;
          if (probing) {
            b.action = "probe";
            return;
          }
          if (!b.contact) {
            b.contact = true;
            b.gripped = t;
            b.bite = Math.max(t + (node ? 0.66 : 0.54), safe);
          }
          b.grip ??= coords(x2, y2);
          const elapsed = t - (b.lastBite ?? -50);
          b.action = elapsed < 0.08 ? "bite" : elapsed < 0.4 ? "chew" : b.bite - t < 0.24 ? "windup" : "grip";
          if (this.level === 0 && this.start != null && b.bed && !b.arrival && n.hp <= 46 && elapsed > 0.78) {
            this.regroupUntil = Math.max(this.regroupUntil, this.clock + 13);
            this.release(b, 13);
            return;
          }
          if (t >= b.bite && diff - step2 < 1) {
            this.bite(b, m);
            b.bite = t + (b.bed ? 1.06 : node ? 0.92 : 0.93) - 0.035 * Math.min(6, this.level);
          }
          return;
        } else goal = coords(tx, ty);
      } else {
        b.action = "scout";
        if (this.reduced) return;
        const wave = t * (b.bed ? 0.56 : 0.79) + b.id * 4;
        const span = b.bed ? 31 : 65;
        goal = coords(b.base.x + Math.sin(wave) * span, b.base.y + Math.cos(wave * 1.7) * 21);
      }
      const d = distance(goal, b);
      if (d < (m ? 0.03 : 6)) return;
      let speed = pace;
      if (!m) {
        const surge = Math.sin(t * 3.7 + b.id * 2.7) + 0.4 * Math.cos(t * 7.4 + b.id);
        speed *= 0.15 + 0.62 * clamp3(0.5 + surge, 0, 1);
      } else speed *= 0.82 + 0.31 * clamp3(d / 68, 0, 1);
      let target = Math.atan2(goal.y - b.y, goal.x - b.x);
      if (d > 90) target += Math.sin(t * 5 + b.id) * 0.15;
      if (!this.reduced && !b.bed && this.pointer && distance(b, this.pointer) < 72 && d > 65 && t > b.turn) {
        b.flee = t + 0.24;
        b.turn = t + 2.7;
        b.escape = Math.atan2(b.y - this.pointer.y, b.x - this.pointer.x);
      }
      if (t < b.flee) {
        target = b.escape;
        speed = pace * 1.45;
      }
      const delta = turn(target - b.angle);
      const rotation = clamp3(delta, -dt * 7.6, dt * 7.6);
      b.angle += rotation;
      const step = Math.min(speed * dt * (1 + 0.14 * Math.sin(t * 6)) * clamp3(Math.cos(delta), 0.04, 1), d);
      b.x += Math.cos(b.angle) * step;
      b.y += Math.sin(b.angle) * step;
      b.phase += step * (b.bed ? 0.49 : 0.234) + Math.abs(rotation) * 2.9;
    }
    tick(dt) {
      this.clock += dt;
      if (!this.quiet && this.start !== null && this.clock >= this.next && this.bugs.length < this.spec.limit) {
        this.next = this.clock + (this.arrive() ? this.spec.interval * rand(0.92, 1.08) : 0.5);
      }
      for (const b of this.bugs) this.advance(b, dt);
      if (this.damaged) for (const n of [...this.g.nodes, ...this.g.links.values()]) {
        if (!(n.hp > 0 && n.hp < 100 && this.clock - n.lastHit >= 5)) continue;
        const start = n.hp;
        n.hp = Math.min(100, n.hp + dt * 9);
        if (Math.floor(start) !== Math.floor(n.hp)) {
          if (n.scars) {
            if (n.hp === 100) n.scars = [];
            else if (n.scars.length) n.scars[0].r = (100 - n.hp) * 0.24 + 1;
            this.events.scar(n, true);
          } else this.events.fray(n, this.map.get(n));
        }
      }
      if (this.repaired.length) this.repaired = this.repaired.filter((it) => this.clock - it.at < 1.35 && this.g.nodes.includes(it.node) && it.node.inputs?.[it.slot]?.link != null);
      if (this.remains.length) this.remains = this.remains.filter((r) => this.clock - r.at < (this.reduced ? 0.58 : 2.85));
      if (this.parts.length) this.parts = this.parts.filter((p) => {
        p.x += dt * p.dx;
        p.y += dt * p.dy;
        p.dy += dt * 188;
        p.angle += p.spin * dt;
        p.life -= dt;
        return p.life > 0;
      });
    }
    render(blank = false) {
      const { c, ds, canvas, ratio: d, clearAreas } = this;
      this.blank = blank;
      c.setTransform(1, 0, 0, 1, 0, 0);
      if (!clearAreas.length) c.clearRect(0, 0, canvas.width, canvas.height);
      else for (let i = 0; i < clearAreas.length; i += 3)
        c.clearRect(clearAreas[i], clearAreas[i + 1], clearAreas[i + 2], clearAreas[i + 2]);
      clearAreas.length = 0;
      c.scale(d, d);
      ds.toCanvasContext(c);
      this.events.status();
      const overlay = this.damaged || this.severed.length || this.repaired.length || this.events.marked();
      if (overlay) this.events.damage(c);
      const patrol = !overlay && !this.remains.length && !this.parts.length;
      for (const r of this.remains) {
        if (!this.visible(r.x, r.y, -110 * r.size * ds.scale)) continue;
        const age = this.clock - r.at;
        const state = impactPose(age, this.reduced);
        c.globalAlpha = state.alpha;
        drawSpecimen(c, r, this.clock, this.reduced, state.pressure, d * ds.scale, state);
        c.globalAlpha = 1;
      }
      for (const b of this.bugs) if (this.visible(b.x, b.y, -(b.bed ? 42 : 110) * b.size * ds.scale)) {
        drawSpecimen(c, b, this.clock, this.reduced, 0, d * ds.scale);
        if (patrol) {
          const scale = d * ds.scale, r = (b.bed ? 55 : 127) * b.size * scale + 3;
          clearAreas.push(
            Math.floor((b.x + ds.offset[0]) * scale - r),
            Math.floor((b.y + ds.offset[1]) * scale - r),
            Math.ceil(2 * r) + 1
          );
        }
      }
      for (const p of this.parts) {
        c.save();
        c.translate(p.x, p.y);
        c.rotate(p.angle);
        c.globalAlpha = Math.min(1, p.life * 6);
        c.beginPath();
        c.moveTo(-p.r, 0.1);
        c.lineTo(p.r * 0.45, -p.r * 0.61);
        c.lineTo(p.r, p.r * 0.35);
        c.lineTo(-p.r * 0.1, p.r * 0.41);
        c.closePath();
        c.fillStyle = p.color;
        c.fill();
        c.restore();
      }
      if (this.damaged) this.events.labels(c);
    }
  };

  // src/compute.js
  var W = 48;
  var H = 32;
  var N = W * H;
  var clip = (x2) => Math.max(0, Math.min(1, x2));
  var vector = (len, fn) => Float32Array.from({ length: len }, (_, i) => fn(i));
  var grid = (fn) => vector(4 * N, fn);
  var at = (x2, y2) => (Math.min(H - 1, Math.max(0, y2)) * W + Math.min(W - 1, Math.max(0, x2))) * 4;
  var gray = (d, i) => d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114;
  async function prepareImages() {
    const result = /* @__PURE__ */ new Map(), c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    for (const file of [...Object.keys(assets), ...levels.map((l) => l.art + ".png")]) {
      const img = new Image();
      img.src = "./art/" + file;
      await img.decode();
      ctx.clearRect(0, 0, W, H);
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, W, H);
      const raw = ctx.getImageData(0, 0, W, H).data;
      result.set(file, grid((i) => raw[i] / 255));
    }
    return result;
  }
  function random(key) {
    let x2 = 73879;
    for (const ch of String(key)) x2 = Math.imul(x2, 131) + ch.codePointAt(0) >>> 0;
    return () => (x2 = Math.imul(x2, 1664525) + 1013904223 >>> 0) / 2147483648 - 1;
  }
  function weights(token) {
    const w = vector(16, random(token.kind + "/" + token.base));
    for (const mod of token.mods || []) {
      const delta = random(token.kind + "/" + mod.name);
      for (let i = 0; i < w.length; i++) w[i] += 0.45 * delta() * mod.strength;
    }
    return w;
  }
  function conditioning(token) {
    const out = new Float32Array(16);
    for (const { clip: clip2, text: text3, weight } of token.parts) {
      const words = text3.toLowerCase().trim().split(/\s+/), w = weights(clip2);
      for (const word of words) {
        const noise = random(word);
        for (let i = 0; i < 16; i++) out[i] += weight * (noise() * (1 + w[i]) + 0.22 * w[(i + 7) % 16]) / Math.sqrt(words.length);
      }
    }
    return out;
  }
  function edges(input, lo2, hi) {
    const g = new Float32Array(N), keep = new Uint8Array(N), q = [];
    const lum = (x2, y2) => gray(input, at(x2, y2));
    for (let y2 = 0; y2 < H; y2++) for (let x2 = 0; x2 < W; x2++) {
      let dx = 0, dy = 0;
      for (let h = -1; h <= 1; h++) {
        const m = h ? 1 : 2;
        dx += m * (lum(x2 + 1, y2 + h) - lum(x2 - 1, y2 + h));
        dy += m * (lum(x2 + h, y2 + 1) - lum(x2 + h, y2 - 1));
      }
      const k = x2 + y2 * W;
      g[k] = Math.hypot(dx, dy) * 0.7;
      if (g[k] >= hi) {
        q.push(k);
        keep[k] = 1;
      }
    }
    for (let i = 0; i < q.length; i++) for (let y2 = -1; y2 < 2; y2++) for (let x2 = -1; x2 < 2; x2++) {
      const k = at(q[i] % W + x2, Math.floor(q[i] / W) + y2) / 4;
      if (!keep[k] && g[k] >= lo2) {
        keep[k] = 1;
        q.push(k);
      }
    }
    return grid((i) => i % 4 === 3 ? 1 : keep[i >> 2]);
  }
  function mask(channel2, raw, grow = 0) {
    const z = ["red", "green", "blue", "alpha"].indexOf(channel2);
    const data = vector(N, (i) => z === 3 ? 1 - raw[i * 4 + 3] : raw[i * 4 + z]);
    if (!grow) return data;
    const r = Math.ceil(grow * W / 768);
    return vector(N, (i) => {
      let v = data[i];
      for (let y2 = -r; y2 <= r; y2++) for (let x2 = -r; x2 <= r; x2++) {
        const j = at(i % W + x2, Math.floor(i / W) + y2) / 4;
        v = Math.max(v, data[j] * clip(1 + grow * W / 768 - Math.hypot(x2, y2)));
      }
      return v;
    });
  }
  function encode(image, vae) {
    const k = 0.95 + weights(vae)[0] * 0.05;
    return grid((i) => {
      const j = i & ~3, y2 = gray(image, j);
      switch (i % 4) {
        case 0:
          return (y2 * 2 - 1) * k;
        case 1:
          return (image[j] - y2) * k;
        case 2:
          return (image[j + 2] - y2) * k;
        default:
          return y2 - gray(image, j % (4 * W) ? j - 4 : j);
      }
    });
  }
  function decode(latent, vae) {
    const k = 0.95 + weights(vae)[0] * 0.05;
    return grid((i) => {
      if (i % 4 === 3) return 1;
      const j = i & ~3, y2 = (latent[j] / k + 1) / 2;
      const diff = [latent[j + 1], -(0.299 * latent[j + 1] + 0.114 * latent[j + 2]) / 0.587, latent[j + 2]];
      return clip(y2 + diff[i % 4] / k);
    });
  }
  function scaled(data, method) {
    if (method === "nearest-exact") return data.slice();
    const t = method === "area" ? 0.38 : method === "bilinear" ? 0.25 : 0.12;
    return grid((i) => {
      const left = i < 4 || i % (4 * W) < 4 ? i : i - 4;
      return data[i] * (1 - t) + data[left] * t;
    });
  }
  function sampling(record, lookup, images2, level) {
    const { args: p, inputs: i } = record;
    const model = lookup(i.model), pos = lookup(i.positive), neg = lookup(i.negative);
    const data = lookup(i.latent_image);
    const area = i.latent_image.mask;
    const m = area ? mask(area.channel, images2.get(area.file), i.latent_image.grow) : null;
    const origin = encode(images2.get(levels[level].art + ".png"), i.latent_image.vae || { kind: "VAE", base: i.model.base });
    const controls = i.positive.controls.map((c) => ({ ...c, field: lookup(c.image) }));
    const rng = random(p.seed + "/" + p.sampler_name);
    const noise = grid(rng);
    const guidance = vector(16, (k) => Math.tanh(model[k] + neg[k] + (pos[k] - neg[k]) * p.cfg * 0.15));
    const initial = grid((k) => data[k] * (1 - p.denoise) + noise[k] * p.denoise);
    const rate = { normal: 1, simple: 1.28, karras: 2, exponential: 2.55 }[p.scheduler];
    const target = grid((k) => origin[k] + guidance[(k + Math.floor(k / 4)) % 16] * 0.089 + noise[k] * 0.22 / Math.sqrt(p.steps));
    let step = 0;
    const latent = initial.slice();
    return (count) => {
      while (step < count) {
        const progress = 1 - p.denoise * (1 - step / p.steps);
        const lerp = 1 - Math.pow(1 - 1 / (p.steps - step + 1), rate);
        const active = controls.filter((c) => c.start <= progress && progress < c.end);
        for (let k = 0; k < 4 * N; k++) {
          let delta = 0;
          for (const c of active) delta += c.field[k & ~3] * Math.min(1, c.strength) * 0.21;
          const goal = (target[k] + delta) * p.denoise + data[k] * (1 - p.denoise);
          latent[k] += (goal - latent[k]) * lerp;
        }
        step++;
      }
      return m ? grid((k) => data[k] * (1 - m[k >> 2]) + latent[k] * m[k >> 2]) : latent;
    };
  }
  function engine(report, level, images2) {
    const store = /* @__PURE__ */ new Map(), samplingSteps = /* @__PURE__ */ new Map();
    const read = (token) => store.get(token);
    function run(n, step) {
      const record = report.records.get(n);
      const { inputs: i, args: p, outputs } = record;
      for (const token of outputs) {
        let data;
        switch (token.kind) {
          case "MODEL":
          case "CLIP":
          case "VAE":
          case "CONTROL_NET":
            data = weights(token);
            break;
          case "CONDITIONING":
            data = conditioning(token);
            break;
          case "MASK":
            data = mask(token.channel, images2.get(token.file));
            break;
          case "IMAGE":
            if (n.type === "Canny") data = edges(read(i.image), p.low_threshold, p.high_threshold);
            else if (n.type === "VAEDecode") data = decode(read(i.samples), i.vae);
            else if (n.type === "ImageScaleBy") data = scaled(read(i.image), p.upscale_method);
            else data = images2.get(token.file);
            break;
          case "LATENT":
            if (n.type === "KSampler") {
              if (!samplingSteps.has(n)) samplingSteps.set(n, sampling(record, read, images2, level));
              data = samplingSteps.get(n)(step ?? p.steps);
            } else if (i.pixels) data = encode(read(i.pixels), i.vae);
            else if (i.samples) data = p.upscale_method ? scaled(read(i.samples), p.upscale_method) : read(i.samples);
            else data = new Float32Array(4 * N);
            break;
        }
        store.set(token, data);
      }
    }
    let last = -1;
    function go(index = report.order.length, step) {
      const end = Math.min(report.order.length - 1, index);
      while (last < end) {
        if (last >= 0 && report.order[last].type === "KSampler") run(report.order[last]);
        last++;
        if (last < index || report.order[last].type !== "KSampler") run(report.order[last]);
      }
      if (end === index && report.order[end]?.type === "KSampler") run(report.order[end], step);
      if (index > end && report.order[end]?.type === "KSampler") run(report.order[end]);
    }
    return { go, read };
  }
  function thumbnail(token, data) {
    if (!data || data.length < 16) return;
    const raw = new Uint8ClampedArray(N * 4);
    for (let i = 0; i < raw.length; i++) {
      const j = i >> 2, channel2 = i % 4;
      let x2 = 1;
      if (channel2 !== 3) {
        if (token.kind === "LATENT") x2 = 0.5 + 0.46 * data[i];
        else if (token.kind === "MASK") x2 = data[j];
        else if (token.kind === "IMAGE") x2 = data[i];
        else {
          const jx = Math.floor(j % W * 16 / W), v = data[jx];
          const row2 = Math.floor(j / W), a = 15 - row2;
          const on = a * v >= 0 && Math.abs(a) <= Math.abs(v) * 11;
          x2 = on ? [0.95, 0.68, 0.26][v >= 0 ? channel2 : 2 - channel2] : row2 === 16 ? 0.35 : 0.1;
        }
      }
      raw[i] = Math.round(255 * clip(x2));
    }
    return raw;
  }

  // src/trace.js
  var el = (tag, text3, cls) => {
    const e = document.createElement(tag);
    if (text3) e.textContent = text3;
    if (cls) e.className = cls;
    return e;
  };
  var short = (s) => String(s).replace(".safetensors", "");
  var dim = (t) => t.w + " \xD7 " + t.h;
  var mods = (t) => t.mods?.map((m) => " + " + short(m.name) + " \xD7 " + m.strength).join("") || "";
  var text2 = (t, d) => {
    if (t.base) return short(t.base) + mods(t);
    if (t.kind === "CONDITIONING") {
      const parts2 = t.parts.map((p) => (p.weight !== 1 ? p.weight + " \xD7 " : "") + "\xAB" + (p.text || "\u2205") + "\xBB" + mods(p.clip));
      return parts2.join(" + ") + t.controls.map((c) => " \xB7 " + c.role + " \xB7 " + short(c.model) + " \xD7 " + c.strength + " \xB7 " + Math.round(c.start * 100) + "\u2013" + Math.round(c.end * 100) + "%").join("");
    }
    if (t.kind === "MASK") return t.channel + (d ? " \xB7 " + Math.round(100 * d.reduce((x2, y2) => x2 + y2, 0) / d.length) + "%" : "") + " \xB7 " + t.file;
    if (t.kind === "LATENT") {
      const shape = "[" + [t.batch, 4, t.h / 8, t.w / 8].join(", ") + "]";
      const pass = t.passes.at(-1)?.params;
      const sampler = pass ? " \xB7 " + pass.sampler_name + " / " + pass.scheduler + " \xB7 " + pass.steps + " steps \xB7 cfg " + pass.cfg + " \xB7 denoise " + pass.denoise + " \xB7 seed " + pass.seed : "";
      return shape + (t.mask ? " \xB7 MASK " + t.mask.file : "") + (t.origin ? " \xB7 " + t.origin : "") + sampler;
    }
    return dim(t) + (t.file ? " \xB7 " + t.file : "") + (t.thresholds ? " \xB7 Canny " + t.thresholds.join("\u2013") : "");
  };
  function createTrace(api, images2) {
    let box, signature, report, state, record, done = false, current = -1, step = 0, rows = [];
    const visible = () => box?.isConnected;
    function mount(container) {
      box = el("div");
      box.id = "pw-pipeline-log";
      box.lang = "en";
      container.style.height = "100%";
      container.replaceChildren(box);
      update(true);
    }
    function line(n, slot, data, token) {
      const row2 = el("div", null, "pw-trace-row");
      const name = el("button", "#" + n.id + " " + (n.title || n.type));
      name.onclick = () => api.showNode(n);
      name.title = "Locate node";
      const kind = el("span", slot, "pw-trace-kind");
      kind.title = labels[slot] || slot;
      const sample2 = el("span", null, "pw-trace-sample");
      const description = el("span", data, "pw-trace-text");
      row2.append(name, kind, sample2, description);
      box.append(row2);
      rows.push({ row: row2, n, token, sample: sample2, description });
    }
    function update(force = false) {
      const plan2 = api.report;
      if (!plan2) return;
      if (done && (!plan2.ok || plan2.signature !== report.signature)) {
        const currentPath = report.targets?.length ? validate(api.graph, api.level, report.targets) : plan2;
        if (!currentPath.ok || currentPath.signature !== report.signature) {
          done = false;
          record = state = report = null;
          current = -1;
          signature = null;
        }
      }
      if (!visible()) return;
      const r = report || plan2;
      const key = r.signature + "|" + r.errors.map((e) => e.why).join("|") + "|" + !!done;
      if (signature === key && !force) return;
      signature = key;
      rows = [];
      const top = el("div", null, "pw-trace-head");
      if (done) {
        const reopen = el("button", "View result");
        reopen.id = "pw-reopen";
        reopen.onclick = () => api.showResult(record, report);
        top.append(reopen);
      }
      const error = r.errors[0];
      if (error) {
        const problem = el("button", error.why, "pw-trace-error");
        problem.onclick = () => api.focus();
        top.append(problem);
      } else {
        const meta = el("span", state ? "48 \xD7 32 sample \xB7 " + (done ? "complete" : "running") : "Execution order");
        top.append(meta);
      }
      box.replaceChildren(top);
      for (const n of r.order) {
        const s = r.records.get(n);
        const issue = r.errors.find((e) => e.node === n);
        if (!s) {
          const ins = Object.entries(r.lookups.get(n).sources).map(([field, v]) => field + " \u2190 #" + v.parent.id);
          line(n, (defs[n.type]?.out || []).join(" \xB7 ") || "IMAGE", issue?.detail || issue?.why || ins.join(" \xB7 ") || defs[n.type]?.help);
          continue;
        }
        if (!s.outputs.length) line(n, "IMAGE", dim(s.inputs.images), s.inputs.images);
        for (const token of s.outputs) line(n, token.kind, text2(token), token);
      }
      paint();
    }
    function paint(only) {
      if (!visible() || !state) return;
      const n = report.order[current];
      for (const r of rows) {
        if (only && only !== r.n) continue;
        r.row.classList.toggle("pw-active", r.n === n);
        if (!r.token) continue;
        const data = state.read(r.token);
        if (!data) continue;
        const buf = thumbnail(r.token, data);
        if (!buf) continue;
        let c = r.sample.firstChild;
        if (!c) {
          c = el("canvas");
          c.width = W;
          c.height = H;
          c.setAttribute("role", "img");
          r.sample.append(c);
        }
        c.getContext("2d").putImageData(new ImageData(buf, W, H), 0, 0);
        const numbers = Array.from(data.slice(0, 4)).map((v) => v.toFixed(2)).join(", ");
        const label3 = labels[r.token.kind] + " \xB7 [" + numbers + ", \u2026]";
        c.title = label3;
        c.setAttribute("aria-label", label3);
        const now = r.n.type === "KSampler" && r.n === n ? step + " / " + report.records.get(n).args.steps + " \xB7 " : "";
        r.description.textContent = now + text2(r.token, data) + (data.length === 16 ? "  [" + numbers + ", \u2026]" : "");
      }
    }
    function begin(next, level, rec) {
      report = next;
      record = rec;
      done = false;
      current = -1;
      step = 0;
      state = engine(next, level, images2);
      update(true);
    }
    function progress(index, count) {
      const moved = current !== index;
      state.go(index, count);
      current = index;
      step = count;
      paint(moved ? null : report.order[index]);
    }
    function finish() {
      state.go();
      current = -1;
      done = true;
      update(true);
    }
    function clear2() {
      report = record = state = signature = null;
      done = false;
      current = -1;
      step = 0;
      update(true);
    }
    return { mount, clear: clear2, begin, progress, finish, update };
  }

  // src/game.js
  var $2 = (s) => document.querySelector(s);
  var compact = () => innerWidth < 800 || innerHeight < 520;
  var id = (n) => String(n).padStart(2, "0");
  var label2 = (n) => "#" + n.id + " " + n.title;
  var frame = () => new Promise(requestAnimationFrame);
  var availableFiles = /* @__PURE__ */ new Set([...Object.keys(assets), ...levels.map((l) => l.art + ".png")]);
  async function play(host, app) {
    await prepareRig();
    const images2 = await prepareImages();
    const view = app.canvas, canvas = view.canvas, ds = view.ds, mgr = app.extensionManager;
    const player = host.player;
    let gameWorkflow = mgr.workflow.activeWorkflow;
    const api = window.comfyAPI.api.api;
    const baseURL = api.apiURL.bind(api);
    host.jobs = [];
    api.apiURL = (route) => {
      if (!route.startsWith("/view?")) return baseURL(route);
      const filename = new URLSearchParams(route.slice(6)).get("filename");
      if (!availableFiles.has(filename)) return "data:,";
      return "./art/" + filename + "?local=1";
    };
    const root = document.createElement("div");
    root.id = "pw";
    root.lang = "en";
    root.innerHTML = `
    <canvas id="pw-life" aria-hidden="true"></canvas>
    <div id="pw-top">
      <button id="pw-menu" title="Lessons" aria-label="Lessons"><i class="mdi mdi-school-outline"></i><span></span><i class="pi pi-angle-down"></i></button>
      <button id="pw-hit" title="Squash a bug (X)"><i class="mdi mdi-bug-outline"></i><span></span></button>
      <button id="pw-pause" title="Pause (Shift + Space)" aria-label="Pause"><i class="pi pi-pause"></i></button>
    </div>
    <div id="pw-guide">
      <button id="pw-aim" title="Locate the issue" aria-label="Locate the issue"><i class="mdi mdi-target"></i></button>
      <button id="pw-hint" title="Show lesson details"></button>
      <span id="pw-status" role="status" class="visually-hidden"></span>
      <button id="pw-edit" title="Nodes and links (I)" aria-label="Nodes and links"><i class="mdi mdi-tune-variant"></i></button>
    </div>
    <dialog id="pw-dialog" aria-label="Pipework"></dialog>`;
    document.body.append(root);
    const life = $2("#pw-life"), dialog = $2("#pw-dialog"), hint = $2("#pw-hint");
    const hitButton = $2("#pw-hit"), hitValue = hitButton.querySelector("span");
    let shownTarget, shownCount, shownScore, shownValue;
    const saved = readPreferences();
    let level = 0, job = null, g = app.rootGraph, checked, loading = true, messageUntil = 0, seq = 0, mark, recall = false;
    const won = new Set(Array.isArray(saved.won) ? saved.won : []);
    const previewed = /* @__PURE__ */ new WeakMap();
    const savePrefs = () => savePreferences({ quiet: swarm.quiet, won: [...won] });
    const terminal = mgr.bottomPanel;
    let prev = 0, uiTime = 0, slow = 0, nextDraw = 0, lastText = "", paused = false;
    const emit = (type, data) => host.socket?.emit(type, data);
    const status = (n) => emit("status", { status: { exec_info: { queue_remaining: n } } });
    function notice(msg, bad = false, seconds = 3) {
      messageUntil = swarm.clock + seconds;
      hint.textContent = msg;
      hint.setAttribute("aria-label", msg);
      lastText = msg;
      $2("#pw-status").textContent = msg;
      $2("#pw-guide").classList.toggle("pw-bad", bad);
    }
    host.offline = () => notice("External links are disabled.", true);
    view.linkConnector.events.addEventListener("after-drop-links", ({ detail }) => {
      const { renderLinks, event: { canvasX: x2, canvasY: y2 } } = detail;
      if (renderLinks.length !== 1 || loading || job) return;
      const node = g.getNodeOnPos(x2, y2), link = renderLinks[0];
      if (!node || node === link.node) return;
      const forward = view.linkConnector.state.connectingTo === "input";
      const slot = forward ? node.getInputOnPos([x2, y2]) : node.getOutputOnPos([x2, y2]);
      if (!slot) return;
      const input = forward ? slot : link.fromSlot, output = forward ? link.fromSlot : slot;
      if (input.type === output.type || ![input, output].every((s) => typeof s.type === "string" && /^[A-Z_]+$/.test(s.type))) return;
      const accepts = forward ? link.canConnectToInput(node, slot) : link.canConnectToOutput(node, slot);
      if (!accepts) notice("Expected " + input.type + " \xB7 received " + output.type, true, 5);
    });
    installWear(view, host);
    const settleRoutes = installRoutes(view, player);
    const wireColor = (kind) => view.constructor.link_type_colors?.[kind] || "#cebaa2";
    const health = (part) => Math.ceil(part.hp) + "%";
    function showAttack() {
      const attacker = swarm.priority, part = attacker?.target;
      const count = swarm.bugs.length, remaining = swarm.countdown;
      const value = swarm.quiet ? "Off" : part ? health(part) : count ? String(count) : remaining + "s";
      if (value === shownValue && part === shownTarget && count === shownCount && swarm.score === shownScore) return;
      if (value !== shownValue) hitValue.textContent = value;
      const target = part ? attacker.nodeMeal ? label2(part) : part.type : "";
      const text3 = swarm.quiet ? "Enable attacks" : !count ? "Next insect in " + remaining + (remaining === 1 ? " second" : " seconds") : (target ? "Biting " + target + " \xB7 " + value + " \xB7 " : "") + "Squash (X)   Active " + count + ", squashed " + swarm.score;
      hitButton.title = text3;
      hitButton.disabled = !swarm.quiet && !count;
      hitButton.setAttribute("aria-label", text3);
      hitButton.classList.toggle("pw-bad", !!part);
      shownValue = value;
      shownCount = count;
      shownScore = swarm.score;
      shownTarget = part;
    }
    function damage(c) {
      for (const l of g.links.values()) if (l.hp < 100 && swarm.map.has(l)) {
        fray(c, l, wireColor(l.type), swarm.clock, swarm.reduced);
      }
      for (const end of swarm.severed) {
        const { node, slot, origin, out, type } = end;
        const color = wireColor(type);
        if (g.nodes.includes(node) && node.inputs[slot]?.link == null && !node.flags.collapsed) tornEnd(c, node.getInputPos(slot), -1, color);
        if (origin && g.nodes.includes(origin) && origin.outputs[out] && !origin.flags.collapsed) tornEnd(c, origin.getOutputPos(out), 1, color);
      }
      for (const pulse of swarm.repaired) recovery(c, pulse, swarm.clock, swarm.reduced, ds.scale);
      if (mark && mark.until > swarm.clock) {
        const n = mark.node;
        if (!g.nodes.includes(n)) return;
        const pt = mark.i != null && n.inputs[mark.i] && !n.flags.collapsed ? n.getInputPos(mark.i) : [n.pos[0] + 14, n.pos[1] - 15];
        c.save();
        c.strokeStyle = host.theme.resolved === "light" ? "#9c4800" : "#ffe195";
        c.lineWidth = 2 / ds.scale;
        c.beginPath();
        c.arc(...pt, Math.max(10, 9 / ds.scale), 0, Math.PI * 2);
        c.stroke();
        c.restore();
      }
    }
    let panelBounds, measuredAt;
    function readPanels() {
      const box = canvas.getBoundingClientRect();
      panelBounds = [];
      for (const el2 of document.querySelectorAll('.actionbar-container,[aria-label="Workflow actions"],[aria-label="Canvas Toolbar"],[data-testid="minimap"],[data-testid="selection-toolbox"],#pw-guide')) {
        const { left, top, right, bottom, width: width2, height: height2 } = el2.getBoundingClientRect();
        if (width2 && height2) panelBounds.push([left - box.x, top - box.y, right - box.x, bottom - box.y]);
      }
      measuredAt = swarm.clock;
    }
    function labels2(c) {
      if (!panelBounds || swarm.clock < measuredAt || swarm.clock - measuredAt >= 0.125) readPanels();
      const left = -ds.offset[0], top = -ds.offset[1], z = ds.scale;
      const bounds = [left, top, left + life.width / (swarm.ratio * z), top + life.height / (swarm.ratio * z)];
      const boxes = panelBounds.map(([l, t, r, b]) => [left + l / z, top + t / z, left + r / z, top + b / z]);
      const size = Math.max(0.9 / ds.scale, Math.min(1, 1.3 / ds.scale));
      const placed = [];
      for (const n of g.nodes) if (n.hp < 100) {
        const at2 = nodeBadge(n, size, bounds, boxes);
        badge(c, at2, n, size);
        placed.push(at2);
      }
      for (const l of g.links.values()) if (l.hp < 100 && swarm.map.has(l)) {
        const owner = swarm.bugs.find((b) => b.target === l && b.contact) || swarm.remains.find((b) => b.target === l);
        const at2 = wireBadge(c, g, l, owner, size, placed, bounds, boxes);
        badge(c, at2, l, size);
        placed.push(at2);
      }
    }
    function badge(c, at2, part, size) {
      const hp = part.hp;
      const healing = hp > 0 && swarm.clock - part.lastHit >= 5;
      c.save();
      c.translate(...at2);
      c.scale(size, size);
      c.beginPath();
      c.roundRect(-24, -10, 48, 20, 6);
      c.fillStyle = healing ? "#21593d" : hp ? "#7b4024" : "#922e21";
      c.fill();
      c.fillStyle = "#fff";
      c.font = "bold 14px sans-serif";
      c.textAlign = "center";
      c.fillText(health(part), 0, 4.7);
      c.restore();
    }
    const swarm = new Swarm(life, ds, {
      live: (n) => checked?.live.has(n) || checked?.live.has(g.getNodeById(n.target_id)),
      rail: () => {
        const nav = document.querySelector('[data-testid="side-toolbar"]')?.getBoundingClientRect();
        const box = canvas.getBoundingClientRect();
        return nav && nav.left <= box.left ? Math.max(0, nav.right - box.left) : 0;
      },
      covered: (x2, y2, entering = false) => {
        const box = canvas.getBoundingClientRect();
        const [u, v] = ds.convertOffsetToCanvas([x2, y2]);
        const top = document.elementFromPoint(box.left + u, box.top + v);
        if (entering) return top !== canvas;
        return top !== canvas && !!top?.closest('#pw,button,.actionbar-container,[data-testid="minimap"],[data-testid="side-toolbar"],canvas');
      },
      scar: () => view.setDirty(true),
      fray: () => {
      },
      status: showAttack,
      marked: () => !!mark,
      damage,
      labels: labels2,
      message: notice,
      failure: (n, bed) => {
        if (!bed) g.removeLink(n.id);
        else n.properties.pipeworkBroken = true;
        view.setDirty(true, true);
        notice(bed ? label2(n) + " is destroyed. Replace the node." : "Severed " + n.type + " \xB7 #" + n.origin_id + " \u2192 #" + n.target_id, true);
        check();
      }
    });
    host.swarm = swarm;
    swarm.quiet = saved.quiet === true;
    function sync() {
      for (const n of g.nodes) {
        n.hp ??= n.properties.pipeworkBroken ? 0 : 100;
        n.scars ??= [];
        n.lastHit ??= -Infinity;
        if (n.type === "LoadImage" || n.type === "LoadImageMask") {
          const file = values(n).image;
          if (assets[file] && previewed.get(n) !== file) {
            previewed.set(n, file);
            mgr._p._s.get("nodeOutput").setNodeOutputs(n, file, { folder: "input" });
            view.setDirty(true, true);
          }
        }
      }
      swarm.wirePaths();
    }
    let graphVersion;
    function check(targets = job?.report.targets) {
      sync();
      graphVersion = g._version;
      checked = validate(g, level, targets);
      if (mark && !checked.errors.some((e) => e.node === mark.node && e.why === mark.why)) mark = null;
      if (!job && root.dataset.state === "invalid" && checked.ok) root.dataset.state = "editing";
      if (job && (!checked.ok || job.signature !== checked.signature)) stop(checked.errors[0]?.why || "The workflow changed during execution.");
      return checked;
    }
    function position(n, horizontalPadding = 40) {
      const box = canvas.getBoundingClientRect(), w = box.width, h = box.height;
      const left = Math.max(0, 60 - box.left);
      const all = g.nodes;
      const x0 = all.length ? Math.min(...all.map((k) => k.pos[0])) : 0;
      const y0 = all.length ? Math.min(...all.map((k) => k.pos[1] - 30)) : 0;
      const x1 = all.length ? Math.max(...all.map((k) => k.pos[0] + k.size[0])) : 1357;
      const y1 = all.length ? Math.max(...all.map((k) => k.pos[1] + k.size[1])) : 620;
      const cx = (w + left) / 2;
      let fit = Math.min(1.13, (w - left - 100) / (x1 - x0), (h - 215) / (y1 - y0));
      if (fit < 0.65) fit = Math.min(0.7, (w - left - horizontalPadding) / (x1 - x0), (h - 112) / (y1 - y0));
      if (!n && fit < 0.61) n = checked?.errors[0]?.node ?? g.getNodeById(3) ?? g.nodes[0];
      ds.scale = n ? Math.max(0.63, Math.min(1.13, (w - left - 30) / n.size[0], (h - 195) / (n.size[1] + 30))) : fit;
      ds.offset = [cx / ds.scale - (n ? n.pos[0] + n.size[0] / 2 : (x1 + x0) / 2), (h * 0.5 + (fit < 0.7 ? 2 : 9)) / ds.scale - (n ? n.pos[1] + n.size[1] / 2 - 15 : (y1 + y0) / 2)];
      view.setDirty(true, true);
    }
    function focus() {
      initialCamera = false;
      const e = check().errors[0];
      if (!e?.node) return mgr.command.execute("Comfy.Canvas.FitView");
      mark = { ...e, until: swarm.clock + 5 };
      if (compact()) position(e.node);
      else {
        view.selectNode(e.node);
        view.centerOnNode(e.node);
      }
      if (e.broken) ui.inspect(e.node);
    }
    let initialCamera = true;
    function enterScene() {
      const decoder = g.getNodeById(8), sink = g.getNodeById(9);
      const first = level === 0 && !recall && decoder?.type === "VAEDecode" && sink?.type === "SaveImage";
      if (!compact() && innerHeight >= 525 && innerWidth >= 950) {
        position(null, first ? 60 : 40);
        if (first) clearEdges(decoder, sink);
        return;
      }
      if (!first) {
        const source = g.nodes.find((n) => n.type === "LoadImage");
        const focus2 = source ?? checked?.errors[0]?.node ?? decoder ?? g.getNodeById(3) ?? g.nodes[0];
        position(focus2);
        if (swarm.start === null && !swarm.quiet && focus2) {
          const [x2, y2] = focus2.pos, [w2, h2] = focus2.size;
          const short3 = innerHeight < 520;
          for (const b of swarm.bugs) {
            const u = x2 + w2 * (b.bed ? 0.29 : 0.66);
            const v = short3 ? y2 + h2 * (b.bed ? 0.73 : 0.24) : b.bed ? y2 + h2 + 33 : y2 - 76;
            Object.assign(b, { x: u, y: v, base: { x: u, y: v } });
          }
        }
        return;
      }
      const w = innerWidth, h = innerHeight, short2 = h < 520;
      const span = Math.max(1, decoder.getOutputPos(0)[0] - sink.getInputPos(0)[0]);
      const scale = ds.scale = Math.max(0.64, Math.min(1.12, (w - 86) / 225, (w - 130) / span, (h - (short2 ? 146 : Math.min(300, 0.47 * h))) / 369));
      if (h < 350 && w >= 465) {
        const [x2, y2] = sink.getInputPos(0), top = decoder.getOutputPos(0)[1];
        const left = Math.max((w + 58) / 2 + (x2 - 1245) * scale, Math.min(w - 290, 340));
        const clearance = Math.min(122, h - 140);
        ds.offset = [left / scale - x2, Math.max(clearance, (h + 38 - (y2 - top) * scale) / 2) / scale - top];
      } else {
        const centerY = short2 ? (h + 42) / 2 : h < 747 ? (h + 38) / 2 : h / 2 - 6 * scale;
        ds.offset = [(w + 58) / 2 / scale - 1245, centerY / scale - 304];
      }
      clearEdges(decoder, sink);
      if (swarm.start === null && !swarm.quiet) {
        const [roach, bed] = swarm.bugs;
        const x2 = short2 ? 1464 : 1235, y2 = short2 ? 185 : h < 747 ? 73 : 54;
        for (const [b, u, v] of [[roach, x2, y2], [bed, 1194, 245]]) if (b) Object.assign(b, { x: u, y: v, base: { x: u, y: v } });
      }
      view.setDirty(true, true);
    }
    function clearEdges(decoder, sink) {
      const [right, top] = ds.convertOffsetToCanvas(decoder.getOutputPos(0));
      const bottom = ds.convertOffsetToCanvas(sink.getInputPos(0))[1];
      const dx = Math.min(0, canvas.clientWidth - 54 - right);
      const dy = innerHeight < 350 ? Math.min(canvas.clientHeight - 54 - bottom, Math.max(0, 112 - top)) : 0;
      ds.offset[0] += dx / ds.scale;
      ds.offset[1] += dy / ds.scale;
    }
    const { visit: visit2, router } = host;
    function checkpoint() {
      if (!root.dataset.level || loading) return;
      if (dialog.open && dialog.contains(document.activeElement)) document.activeElement.blur();
      visit2.book.put(snapshot(level, recall, g, swarm, ds, innerWidth, innerHeight));
    }
    let pendingVisit;
    function traverse(i) {
      if (loading) {
        pendingVisit = i;
        return;
      }
      load(i, void 0, true);
    }
    async function load(i, memory, fromHistory = false) {
      if (loading && root.dataset.level) return;
      const initial = !root.dataset.level;
      if (!initial && i !== level) checkpoint();
      if (memory !== void 0) visit2.book.clear(i);
      const row2 = visit2.book.get(i);
      loading = true;
      if (job) stop("Lesson changed.");
      level = i;
      recall = memory ?? !!row2?.graph.extra.pipework.recall;
      mark = null;
      messageUntil = 0;
      lastText = "";
      paused = false;
      if (!fromHistory && !initial) await visit2.show(router, i);
      dialog.close();
      if (terminal.activePanel === "terminal") terminal.togglePanel("terminal");
      mgr.sidebarTab.activeSidebarTabId = null;
      const scene = row2 ? structuredClone(row2.graph) : scenario(i, recall);
      const filename = levels[i].name + ".json";
      if (!gameWorkflow || gameWorkflow.isPersisted || mgr.workflow.activeWorkflow !== gameWorkflow) {
        gameWorkflow = mgr.workflow.createNewTemporary(filename, scene);
      } else {
        const path = "workflows/" + filename;
        if (gameWorkflow.path !== path) await mgr.workflow.renameWorkflow(gameWorkflow, path);
      }
      const outputStore = mgr._p._s.get("nodeOutput");
      if (gameWorkflow === mgr.workflow.activeWorkflow) outputStore.resetAllOutputsAndPreviews();
      await app.loadGraphData(scene, true, false, gameWorkflow, { skipAssetScans: true });
      gameWorkflow = mgr.workflow.activeWorkflow;
      const history2 = gameWorkflow?.changeTracker;
      if (history2) {
        history2.nodeOutputs = {};
        history2.undoQueue.length = history2.redoQueue.length = 0;
      }
      outputStore.resetAllOutputsAndPreviews();
      g = app.rootGraph;
      swarm.reset(g, i);
      sync();
      checked = validate(g, level);
      trace.clear();
      await frame();
      initialCamera = !(row2 && recover(row2, g, swarm, ds, innerWidth, innerHeight));
      if (initialCamera) enterScene();
      workflow = gameWorkflow;
      lastSession = null;
      loading = false;
      header();
      root.dataset.state = "editing";
      notice(goals[level], false, 10);
      view.setDirty(true, true);
      if (player.parked) still();
      else if (!initial) canvas.focus({ preventScroll: true });
      if (pendingVisit != null) {
        const next = pendingVisit;
        pendingVisit = void 0;
        if (next !== level) traverse(next);
      }
    }
    function header() {
      root.dataset.level = String(level + 1);
      player.level?.(level);
      $2("#pw-menu span").textContent = id(level + 1) + " / " + id(levels.length);
      $2("#pw-menu span").dataset.short = level + 1 + "/" + levels.length;
      $2("#pw-menu").title = levels[level].name + ", Lessons";
      $2("#pw-menu").setAttribute("aria-label", "Lessons, " + levels[level].name);
      showAttack();
      update();
    }
    function change(action) {
      g.beforeChange();
      try {
        action();
      } finally {
        g.afterChange();
        view.setDirty(true, true);
        messageUntil = 0;
        check();
        update();
      }
    }
    function setQuiet(quiet) {
      swarm.setQuiet(quiet);
      if (!quiet && initialCamera && compact()) enterScene();
      savePrefs();
      update();
    }
    const actions = {
      root,
      dialog,
      view,
      mgr,
      change,
      check,
      swarm,
      won,
      load,
      focus,
      setQuiet,
      player,
      theme: host.theme,
      position(n) {
        initialCamera = false;
        position(n);
      },
      get graph() {
        return g;
      },
      get level() {
        return level;
      },
      get recall() {
        return recall;
      },
      get report() {
        return checked;
      },
      openTrace() {
        if (terminal.activePanel !== "terminal") terminal.togglePanel("terminal");
      },
      showNode(n) {
        if (!g.nodes.includes(n)) return;
        initialCamera = false;
        if (compact() && terminal.activePanel === "terminal") terminal.togglePanel("terminal");
        view.selectNode(n);
        position(n);
      },
      showResult: (record, report) => ui.result(record, report)
    };
    const ui = panels(actions), trace = createTrace(actions, images2);
    let requestBatch = 1, pending = [];
    host.removePending = (filter) => {
      pending = pending.filter((rec) => {
        if (!filter(rec.id)) return true;
        rec.status = "cancelled";
        rec.execution_end_time = Date.now();
        return false;
      });
      if (job) {
        job.remaining = pending.length + 1;
        status(job.remaining);
      }
    };
    function stop(reason = "Cancelled.") {
      if (!job) return;
      const data = { prompt_id: job.prompt_id, node_id: job.node, executed: job.order.slice(0, job.index).map((n) => String(n.id)) };
      Object.assign(job.record, { status: "cancelled", execution_end_time: Date.now() });
      job = null;
      host.removePending(() => true);
      emit("execution_interrupted", data);
      emit("executing", { node: null });
      status(0);
      root.dataset.state = "interrupted";
      notice("Run stopped. " + reason, true, 7);
      trace.clear();
    }
    host.stop = stop;
    function reject(issue) {
      if (issue.node) mark = { ...issue, until: swarm.clock + 6 };
      notice(issue.why, true, 8);
      root.dataset.state = "invalid";
      trace.clear();
    }
    const queue = app.queuePrompt.bind(app);
    app.queuePrompt = async (number2, batch = 1, targets) => {
      if (job || loading || dialog.open) return false;
      swarm.engage();
      const issue = check(targets).errors[0];
      if (issue) {
        reject(issue);
        return false;
      }
      requestBatch = Math.min(4, Math.max(1, Math.floor(batch) || 1));
      return queue(number2, 1, targets);
    };
    function enqueue(body, count) {
      const records = [];
      for (let i = 0; i < count; i++) {
        const number2 = ++seq;
        const record = {
          id: "pipework-" + number2,
          number: number2,
          status: "pending",
          create_time: Date.now(),
          workflow: { extra_data: { extra_pnginfo: body.extra_data?.extra_pnginfo } }
        };
        records.push(record);
        host.jobs.unshift(record);
      }
      host.jobs.length = Math.min(12, host.jobs.length);
      return records;
    }
    function start(body, result) {
      const record = pending.shift(), prompt_id = record.id, remaining = pending.length + 1;
      Object.assign(record, { status: "in_progress", execution_start_time: Date.now() });
      let units = 0;
      const timeline = result.order.map((n) => {
        const at2 = units, duration = n.type === "KSampler" ? 6 : 1;
        units += duration;
        return { at: at2, duration };
      });
      trace.begin(result, level, record);
      job = {
        prompt_id,
        record,
        body,
        remaining,
        pass: requestBatch - remaining + 1,
        at: swarm.clock,
        signature: result.signature,
        order: result.order,
        timeline,
        units,
        duration: Math.min(11, units * 0.33),
        index: -1,
        step: 0,
        report: result
      };
      root.dataset.state = "running";
      messageUntil = 0;
      mark = null;
      $2("#pw-guide").classList.remove("pw-bad");
      return prompt_id;
    }
    host.queue = (body) => {
      if (job || loading) return Response.json({ node_errors: {} });
      const result = check(body.partial_execution_targets);
      if (result.errors.length || result.order.some((n) => body.prompt?.[n.id]?.class_type !== n.type)) {
        reject(result.errors[0] || { why: "Connect a complete path to an output." });
        return Response.json({ node_errors: {} });
      }
      pending = enqueue(body, requestBatch);
      const number2 = pending[0].number;
      const prompt_id = start(body, result);
      return Response.json({ prompt_id, number: number2, node_errors: {} });
    };
    function complete() {
      const { prompt_id, record, report, remaining, body } = job;
      const outputs = {};
      for (const sink of report.sinks) {
        const node = String(sink.id), src = report.records.get(sink).inputs.images;
        const filename = src.passes.length ? levels[level].art + ".png" : src.edges && assets[src.file]?.kind === "control" ? "bridge-edges.png" : src.file;
        outputs[node] = { images: [{ filename, subfolder: "", type: "output" }] };
        emit("executed", { prompt_id, node, output: outputs[node] });
      }
      const nodeId = String(report.primary.id);
      Object.assign(record, {
        status: "completed",
        execution_end_time: Date.now(),
        outputs,
        outputs_count: report.sinks.length,
        preview_output: { ...outputs[nodeId].images[0], mediaType: "images", nodeId }
      });
      job = null;
      emit("execution_success", { prompt_id, timestamp: Date.now() });
      emit("executing", { node: null });
      status(remaining - 1);
      if (remaining > 1) {
        start(body, checked);
        return;
      }
      root.dataset.state = "success";
      won.add(level);
      savePrefs();
      trace.finish();
      notice("Ready", false, 0);
      update();
      ui.result(record, report);
    }
    function execute() {
      if (!job) return;
      const { prompt_id, order, timeline } = job;
      const p = (swarm.clock - job.at) / job.duration;
      if (p >= 1) {
        check();
        if (job) complete();
        return;
      }
      const at2 = p * job.units;
      const index = timeline.findLastIndex((t) => at2 >= t.at);
      const n = order[index], node = String(n.id);
      const portion = (at2 - timeline[index].at) / timeline[index].duration;
      const changed = job.index !== index;
      if (changed) {
        if (job.index === -1) {
          status(job.remaining);
          emit("execution_start", { prompt_id, timestamp: Date.now() });
        } else if (!defs[order[job.index].type].sink) emit("executed", { prompt_id, node: job.node, output: {} });
        job.index = index;
        job.node = node;
        job.step = 0;
        emit("executing", { node, prompt_id });
        trace.progress(index, 0);
      }
      const steps = n.type === "KSampler" ? job.report.records.get(n).args.steps : 0;
      const step = Math.min(steps, 1 + Math.floor(portion * steps));
      const stepped = step !== job.step;
      if (stepped) {
        job.step = step;
        trace.progress(index, step);
      }
      const elapsed = swarm.clock - job.lastOverlay;
      if (changed || (steps ? stepped && (step === steps || elapsed >= 0.07) : elapsed >= 0.13)) {
        job.lastOverlay = swarm.clock;
        if (steps) emit("progress", { value: step, max: steps, node, prompt_id });
        const percent = steps ? Math.round(100 * step / steps) : Math.floor(100 * portion);
        const nodes = Object.fromEntries(order.map((entry, i) => {
          const id2 = String(entry.id);
          return [id2, {
            node_id: id2,
            display_node_id: id2,
            prompt_id,
            state: i < index ? "finished" : i === index ? "running" : "pending",
            value: i < index ? 100 : i > index ? 0 : percent,
            max: 100
          }];
        }));
        emit("progress_state", { prompt_id, nodes });
        const progress = steps ? n.title + " \xB7 " + step + " / " + steps : n.title;
        const line = (requestBatch > 1 ? job.pass + "/" + requestBatch + " \xB7 " : "") + progress;
        if (hint.textContent !== line) {
          if (hint.firstChild) hint.firstChild.data = line;
          else hint.textContent = line;
          hint.setAttribute("aria-label", line);
        }
      }
    }
    function update() {
      const e = checked.errors[0];
      const chewing = swarm.priority;
      trace.update();
      if (messageUntil > swarm.clock || job) return;
      const msg = chewing ? "Biting " + (chewing.nodeMeal ? chewing.target.title : chewing.target.type) : e?.broken ? label2(e.node) + " needs replacement" : "";
      if (msg !== lastText || hint.textContent !== msg) {
        lastText = msg;
        hint.textContent = msg;
        $2("#pw-guide").classList.toggle("pw-bad", !!(chewing || e?.broken));
        hint.setAttribute("aria-label", msg || goals[level]);
        hint.title = msg ? "Show lesson details" : goals[level];
      }
    }
    let workflow = null, lastSession = null, obscured = false;
    function observeWorkflow() {
      const active = mgr.workflow.activeWorkflow;
      const doc = app.rootGraph.extra?.pipework;
      const id2 = doc?.index;
      const key = [active?.path, id2, doc?.recall].join("/");
      if (g === app.rootGraph && workflow === active && lastSession === key) return;
      if (workflow !== null && (g !== app.rootGraph || workflow !== active || id2 != null && id2 !== level)) {
        if (job) stop("Workflow changed.");
        g = app.rootGraph;
        if (Number.isInteger(id2) && levels[id2]) {
          level = id2;
          recall = !!doc.recall;
          void visit2.show(router, level, true);
        }
        swarm.reset(g, level);
        trace.clear();
        mark = null;
        header();
        root.dataset.state = "editing";
        notice(goals[level], false, 7);
      }
      workflow = active;
      lastSession = key;
    }
    let animation = 0, redraw = 0;
    function animate(now) {
      if (player.parked) return;
      animation = requestAnimationFrame(animate);
      settleRoutes();
      if (document.hidden || dialog.open || paused || loading) {
        prev = 0;
        return;
      }
      const dt = prev ? Math.min(0.1, (now - prev) / 1e3) : 0;
      prev = now;
      if (now > uiTime) {
        observeWorkflow();
        const tab2 = mgr.sidebarTab.activeSidebarTabId;
        root.classList.toggle("pw-sidebar", !!tab2);
        root.classList.toggle("pw-panel", !!terminal.bottomPanelVisible);
        obscured = !!document.querySelector(".p-dialog-mask,[role=dialog][aria-modal=true]:not(.workflow-popover-fade)") || !!(tab2 && (compact() || tab2 === "pipework"));
        check();
        update();
        uiTime = now + 125;
      } else if (job && graphVersion !== g._version) check();
      if (obscured) {
        prev = 0;
        return;
      }
      if (player.embedded && swarm.start === null && !swarm.quiet) swarm.engage();
      const serial = swarm.serial;
      swarm.tick(dt);
      execute();
      slow = dt > 0.038 ? slow + 1 : Math.max(slow - 1, 0);
      if (slow > 21 && !swarm.low) {
        swarm.low = true;
        swarm.resize();
      }
      if (now > nextDraw || swarm.serial !== serial) {
        if (mark && mark.until < swarm.clock) mark = null;
        const idle = !swarm.bugs.length && !swarm.remains.length && !swarm.parts.length && !swarm.severed.length && !swarm.repaired.length && !mark && !swarm.damaged;
        if (!idle || !swarm.blank) swarm.render(idle);
        else showAttack();
        nextDraw = now + (idle ? 250 : swarm.low || swarm.reduced ? 32 : 15);
      }
    }
    const paintedImages = /* @__PURE__ */ new WeakMap();
    const setDirty = view.setDirty;
    view.setDirty = function(...args) {
      const result = setDirty.apply(this, args);
      if (player.parked && !loading && g.nodes.some((n) => n.imgs?.length && paintedImages.get(n) !== n.imgs)) still();
      return result;
    };
    function still() {
      cancelAnimationFrame(redraw);
      redraw = requestAnimationFrame(() => {
        if (!player.parked || loading) return;
        for (const n of g.nodes) if (n.imgs?.length) paintedImages.set(n, n.imgs);
        view.draw(true, true);
        swarm.render();
        player.syncStill();
      });
    }
    function resumeTip(e) {
      if (e.buttons) return;
      window.removeEventListener("mousemove", resumeTip);
      document.documentElement.removeAttribute("data-pw-tip-muted");
    }
    function muteTip() {
      document.documentElement.setAttribute("data-pw-tip-muted", "");
      window.addEventListener("mousemove", resumeTip);
    }
    function engage(active) {
      cancelAnimationFrame(animation);
      cancelAnimationFrame(redraw);
      prev = uiTime = nextDraw = 0;
      if (!active) {
        if (view.pointer.isDown || view.pointer.pointerId != null) view.pointer.reset();
        if (view.linkConnector.isConnecting) view.linkConnector.reset(true);
        if (view._previously_dragging_canvas != null) {
          view.read_only = false;
          view.dragging_canvas = false;
          view._previously_dragging_canvas = null;
        }
        view.pause_rendering = true;
        view.stopRendering();
        swarm.pointer = null;
        muteTip();
        still();
        return;
      }
      animation = requestAnimationFrame((now) => {
        if (player.parked) return;
        view.pause_rendering = false;
        view.setDirty(true, true);
        view.startRendering();
        if (!dialog.open && document.activeElement === document.body) canvas.focus({ preventScroll: true });
        animate(now);
      });
    }
    function hit() {
      swarm.squash(swarm.priority || swarm.bugs[0]);
    }
    function xy(e) {
      const r = canvas.getBoundingClientRect();
      return ds.convertCanvasToOffset([e.clientX - r.left, e.clientY - r.top]);
    }
    window.addEventListener("pointerdown", (e) => {
      if (dialog.open || loading || root.contains(e.target)) return;
      if (e.target !== canvas && !e.target.closest("#graph-canvas-container")) return;
      if (e.target !== canvas && e.target.closest("button,input,textarea,select,a,[role=button],.minimap-canvas")) {
        if (e.target.closest(".minimap-canvas,[data-testid=minimap-viewport]")) initialCamera = false;
        return;
      }
      muteTip();
      const [x2, y2] = xy(e), bug = e.button === 0 && swarm.hit(x2, y2, e.pointerType === "touch");
      if (bug) {
        e.stopImmediatePropagation();
        e.preventDefault();
        swarm.squash(bug, { x: x2, y: y2 });
        return;
      }
      initialCamera = false;
      swarm.engage();
      messageUntil = 0;
      mark = null;
    }, true);
    canvas.addEventListener("wheel", () => initialCamera = false, { passive: true });
    canvas.addEventListener("pointermove", (e) => {
      const [x2, y2] = xy(e);
      swarm.pointer = { x: x2, y: y2 };
    });
    canvas.addEventListener("pointerleave", () => {
      swarm.pointer = null;
      muteTip();
    });
    mgr.sidebarTab.registerSidebarTab({
      id: "pipework",
      title: "Lessons",
      tooltip: "Lessons",
      icon: "mdi mdi-school-outline",
      type: "custom",
      render: ui.lessonTab
    });
    $2("#pw-menu").onclick = () => mgr.sidebarTab.toggleSidebarTab("pipework");
    $2("#pw-hit").onclick = () => {
      if (swarm.quiet) setQuiet(false);
      else hit();
    };
    $2("#pw-pause").onclick = ui.pause;
    $2("#pw-aim").onclick = focus;
    $2("#pw-edit").onclick = () => ui.inspect();
    $2("#pw-hint").onclick = ui.hint;
    window.addEventListener("keydown", (e) => {
      if (dialog.open && e.key === "Escape") {
        e.preventDefault();
        e.stopImmediatePropagation();
        dialog.close();
        return;
      }
      if (dialog.open || e.target.closest?.("input,textarea,select,[contenteditable=true],[role=dialog],.p-dialog") || e.ctrlKey || e.altKey || e.metaKey || e.repeat) return;
      if (["Period", "Equal", "Minus", "NumpadAdd", "NumpadSubtract"].includes(e.code)) initialCamera = false;
      const fn = { KeyX: hit, KeyI: () => ui.inspect(), KeyP: ui.pause, Space: e.shiftKey ? ui.pause : null }[e.code];
      if (fn) {
        e.preventDefault();
        e.stopImmediatePropagation();
        fn();
      }
    }, true);
    installWorkbench(mgr, host, () => ui.help(), ui.inspect, notice, (container) => trace.mount(container), view, ui.replaceBroken);
    host.theme.connect(mgr, () => {
      view.setDirty(true, true);
      if (!loading && player.parked) still();
      else nextDraw = 0;
    });
    host.boot.stage(0.95, "Graph");
    visit2.connect(router, () => level, traverse, checkpoint);
    await load(player.start);
    let previousWidth = innerWidth, previousHeight = innerHeight;
    const resize = () => {
      if (!innerWidth || !innerHeight) return;
      if (!loading && (innerWidth !== previousWidth || innerHeight !== previousHeight)) {
        if (initialCamera) enterScene();
        else {
          ds.offset[0] += (innerWidth - previousWidth) / 2 / ds.scale;
          ds.offset[1] += (innerHeight - previousHeight) / 2 / ds.scale;
          view.setDirty(true, true);
        }
        previousWidth = innerWidth;
        previousHeight = innerHeight;
      }
      const r = canvas.getBoundingClientRect();
      panelBounds = null;
      Object.assign(life.style, { top: r.y + "px", left: r.x + "px", width: r.width + "px", height: r.height + "px" });
      root.style.setProperty("--pw-base", Math.max(0, innerHeight - r.bottom) + "px");
      root.style.setProperty("--pw-center", r.left + r.width * 0.5 + "px");
      root.style.setProperty("--pw-width", r.width + "px");
      swarm.resize();
      if (player.parked) still();
    };
    new ResizeObserver(resize).observe(canvas);
    window.addEventListener("resize", resize);
    player.connect(engage);
    if (!player.parked) animation = requestAnimationFrame(animate);
  }

  // src/local.js
  isolateEditor();
  var search = new URLSearchParams(location.search);
  var reference = search.get("reference") === "1" && !search.has("embed");
  var info2 = definitions({ reference });
  var settings = { "Comfy.TutorialCompleted": true, "Comfy.InstalledVersion": "1.45.15", "Comfy.Locale": "en", "Comfy.Workflow.Persist": false, "Comfy.Workflow.ShowMissingModelsWarning": false };
  var appHost = window.pipework = { info: info2, about, reference };
  if (!appHost.reference) {
    appHost.player = embedding(search);
    appHost.theme = themes(appHost.player, settings);
    cleanAddress(appHost.player);
    appHost.visit = visit(appHost.player, tabStore());
  }
  appHost.localize = (global) => {
    if (appHost.reference) return;
    global.locale.value = "en";
    const nodeDefs = Object.fromEntries(Object.entries(info2).filter(([, n]) => n.description).map(([type, n]) => [type, { description: n.description }]));
    global.mergeLocaleMessage("en", {
      g: { comfy: "Core", logoAlt: "Pipework", comfyOrgLogoAlt: "Pipework" },
      settingsCategories: { Comfy: "General" },
      sideToolbar: { nodeLibraryTab: { sections: { comfyNodes: "Core nodes" }, filterOptions: { comfyNodes: "Core nodes" } } },
      nodeDefs
    });
  };
  appHost.boot = beginLoading(appHost.reference, appHost.player);
  if (!appHost.reference) Object.assign(settings, {
    "Comfy.Graph.CanvasInfo": false,
    "Comfy.QueueButton.BatchCountLimit": 4,
    "Comfy.Workflow.AutoSave": "off",
    "Comfy.Locale": "en",
    "Comfy.VueNodes.Enabled": false
  });
  var nativeOpen = window.open.bind(window);
  window.open = (url, ...args) => url && new URL(url, location.href).origin === location.origin ? nativeOpen(url, ...args) : null;
  document.addEventListener("click", (e) => {
    const a = e.target.closest?.("a[href]");
    if (a && /^https?:/.test(a.protocol) && a.origin !== location.origin) {
      e.preventDefault();
      e.stopImmediatePropagation();
      appHost.offline?.();
    }
  }, true);
  var upstreamFetch = window.fetch.bind(window);
  var nativeXHR = window.XMLHttpRequest;
  var json2 = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } });
  var LocalSocket = class extends EventTarget {
    static OPEN = 1;
    constructor() {
      super();
      this.readyState = 0;
      appHost.socket = this;
      const start = setInterval(() => {
        if (appHost.boot.failed) {
          clearInterval(start);
          return;
        }
        if (!window.app?.isGraphReady) return;
        clearInterval(start);
        this.readyState = 1;
        this.dispatchEvent(new Event("open"));
        this.emit("status", { sid: "pipework", status: { exec_info: { queue_remaining: 0 } } });
      }, 20);
    }
    emit(type, data) {
      this.dispatchEvent(new MessageEvent("message", { data: JSON.stringify({ type, data }) }));
    }
    send() {
    }
    close() {
      this.readyState = 3;
    }
  };
  window.WebSocket = LocalSocket;
  navigator.sendBeacon = () => false;
  var requests = [];
  appHost.calls = requests;
  async function handle(url, method = "GET", body) {
    const path = decodeURIComponent(url.pathname).replace(/^.*?\/(api|internal)\//, "/");
    if (requests.length < 150) requests.push(method + " " + path);
    if (path === "/users") appHost.boot.stage(0.48, "Workspace");
    if (path === "/settings") appHost.boot.stage(0.56, "Interface");
    if (path === "/object_info") appHost.boot.stage(0.7, "Nodes");
    if (path === "/object_info") return json2(info2);
    if (path === "/users") return json2({ storage: "browser" });
    if (path === "/settings") return json2(settings);
    if (path.startsWith("/settings/")) {
      const name = path.slice(10);
      if (method === "POST") settings[name] = JSON.parse(body);
      return json2(settings[name] ?? null);
    }
    if (path === "/prompt" && method === "POST") return appHost.queue?.(JSON.parse(body)) ?? json2({ error: { message: "Offline" } }, 400);
    if (path === "/prompt") return json2({ exec_info: { queue_remaining: (appHost.jobs || []).filter((r) => r.status === "pending" || r.status === "in_progress").length } });
    if ((path === "/history" || path === "/queue") && method === "POST") {
      const request = JSON.parse(body || "{}");
      const remove = (id2) => request.clear || request.delete?.includes(id2);
      if (path === "/queue") appHost.removePending?.(remove);
      else if (appHost.jobs) appHost.jobs = appHost.jobs.filter((r) => r.status === "pending" || r.status === "in_progress" || !remove(r.id));
      return json2({});
    }
    if (path === "/interrupt") {
      appHost.stop?.();
      return json2({});
    }
    if (path === "/queue") return json2({ queue_running: [], queue_pending: [] });
    if (path === "/system_stats") return json2({ system: { comfyui_version: "0.0.0", required_frontend_version: "1.45.15", os: "browser", argv: [], embedded_python: false, python_version: "", pytorch_version: "" }, devices: [] });
    if (path === "/jobs") {
      const filters = url.searchParams.get("status")?.split(",");
      const jobs = (appHost.jobs || []).filter((j) => !filters || filters.includes(j.status));
      const offset2 = Math.max(0, +url.searchParams.get("offset") || 0), limit = Math.max(1, +url.searchParams.get("limit") || 30);
      return json2({ jobs: jobs.slice(offset2, offset2 + limit), pagination: { offset: offset2, limit, total: jobs.length, has_more: jobs.length > offset2 + limit } });
    }
    if (path.startsWith("/jobs/")) return json2(appHost.jobs?.find((j) => j.id === path.slice(6)) || {});
    if (path === "/assets") return json2({ assets: [], total: 0, has_more: false });
    if (path === "/userdata" || path.startsWith("/userdata/")) return appHost.reference ? json2(path === "/userdata" ? [] : {}, path === "/userdata" ? 200 : 404) : fileApi(appHost, url, path, method, body);
    if (path === "/extensions" || path === "/embeddings" || path.startsWith("/experiment/models") || path === "/models" || path === "/logs") return json2([]);
    if (path.startsWith("/templates/")) return json2([]);
    return json2({});
  }
  var apiPath = (u) => /\/(api|internal|templates|manager)\//.test(u.pathname);
  var local = (u) => u.origin === location.origin;
  window.fetch = async (input, opts = {}) => {
    const u = new URL(input.url || input, location.href);
    if (!local(u) && !["blob:", "data:"].includes(u.protocol)) return json2({}, 403);
    if (apiPath(u)) return handle(u, opts.method || input.method, opts.body ?? (input instanceof Request ? await input.clone().text() : void 0));
    if ((opts.method || input.method || "GET") !== "GET") return json2({}, 403);
    return upstreamFetch(input, opts);
  };
  window.XMLHttpRequest = class extends nativeXHR {
    open(method, url, ...rest) {
      const u = new URL(url, location.href);
      if (local(u) && !apiPath(u) && method.toUpperCase() === "GET") return super.open(method, url, ...rest);
      this.mock = { method, u };
    }
    setRequestHeader(...a) {
      if (!this.mock) super.setRequestHeader(...a);
    }
    getAllResponseHeaders() {
      return this.mock ? "content-type: application/json\r\n" : super.getAllResponseHeaders();
    }
    getResponseHeader(k) {
      return this.mock ? "application/json" : super.getResponseHeader(k);
    }
    async send(body) {
      if (!this.mock) return super.send(body);
      const { method, u } = this.mock;
      const response = local(u) ? await handle(u, method, body) : json2({}, 403);
      const text3 = await response.text();
      for (const [k, value] of Object.entries({ status: response.status, readyState: 4, responseText: text3, response: text3, statusText: response.statusText, responseURL: u.href }))
        Object.defineProperty(this, k, { value, configurable: true });
      for (const name of ["readystatechange", "load", "loadend"]) this.dispatchEvent(new ProgressEvent(name));
    }
  };
  if (!appHost.reference) {
    const ready = setInterval(() => {
      if (appHost.boot.failed) {
        clearInterval(ready);
        return;
      }
      if (!window.app?.isGraphReady || window.app.extensionManager.spinner || !window.app.rootGraph.nodes.length) return;
      clearInterval(ready);
      appHost.boot.stage(0.9, "Workflow");
      play(appHost, window.app).then(() => requestAnimationFrame(() => appHost.boot.complete()), (error) => {
        appHost.boot.failure();
        console.error(error);
      });
    }, 40);
  }
})();
