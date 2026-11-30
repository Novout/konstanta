# Gera as texturas da fase de neve a partir das texturas da floresta.
# Generates the snow phase textures from the forest textures.
#
# Uso / Usage: powershell -ExecutionPolicy Bypass -File scripts/sprites/snow.ps1
#
# Mantém o tamanho de cada imagem (a profundidade e a colisão dependem dele).
# Keeps each image's size (depth and collision depend on it).

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @'
using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

public static class Snow {
  static double Lum(int r, int g, int b) { return (0.3 * r + 0.59 * g + 0.11 * b) / 255.0; }
  static double Clamp(double v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  static int Mix(double a, double b, double t) { return (int)Math.Round(a + (b - a) * t); }

  static byte[] Read(Bitmap bmp, out BitmapData data) {
    var rect = new Rectangle(0, 0, bmp.Width, bmp.Height);
    data = bmp.LockBits(rect, ImageLockMode.ReadWrite, PixelFormat.Format32bppArgb);
    var bytes = new byte[data.Stride * bmp.Height];
    Marshal.Copy(data.Scan0, bytes, 0, bytes.Length);
    return bytes;
  }

  static Bitmap Load(string path) {
    using (var src = new Bitmap(path)) {
      var bmp = new Bitmap(src.Width, src.Height, PixelFormat.Format32bppArgb);
      using (var g = Graphics.FromImage(bmp)) g.DrawImage(src, 0, 0, src.Width, src.Height);
      return bmp;
    }
  }

  // Quantos pixels acima deste são opacos (até `max`): perto de 0 = topo.
  // How many pixels above this one are opaque (up to `max`): near 0 = top.
  static int DepthFromTop(byte[] px, int stride, int x, int y, int max) {
    for (int d = 1; d <= max; d++) {
      int yy = y - d;
      if (yy < 0 || px[yy * stride + x * 4 + 3] < 40) return d - 1;
    }
    return max;
  }

  // mode: ground | tree | grass | stone
  public static void Convert(string input, string output, string mode, int cap, double shade, int blk) {
    var bmp = Load(input);
    BitmapData data;
    var px = Read(bmp, out data);
    var src = (byte[])px.Clone();
    int w = bmp.Width, h = bmp.Height, stride = data.Stride;

    for (int y = 0; y < h; y++) {
      for (int x = 0; x < w; x++) {
        int i = y * stride + x * 4;
        int b = src[i], g = src[i + 1], r = src[i + 2], a = src[i + 3];
        if (a == 0) continue;
        double l = Lum(r, g, b);
        int nr = r, ng = g, nb = b;

        if (mode == "ground") {
          // Mesmas pinceladas, em tons de neve. / Same brush strokes, in snow tones.
          double t = Math.Pow(Clamp((l - 0.08) / 0.5), 0.75) * shade + (1 - shade) * 0.5;
          nr = Mix(150, 246, t); ng = Mix(170, 250, t); nb = Mix(200, 255, t);
        } else if (mode == "tree") {
          bool leaf = g > r && g >= b - 10;
          int top = DepthFromTop(src, stride, x, y, cap);
          if (leaf) {
            // Partes iluminadas (topo dos galhos) viram neve; o resto, pinheiro escuro.
            // Lit parts (top of branches) become snow; the rest, dark pine.
            double snow = Clamp((l - 0.24) / 0.14);
            if (top < cap) snow = Math.Max(snow, 1 - top / (double)cap);
            double dr = 22 + 50 * l, dg = 48 + 70 * l, db = 50 + 62 * l;
            nr = Mix(dr, 238, snow); ng = Mix(dg, 244, snow); nb = Mix(db, 252, snow);
          } else {
            nr = Mix(r, l * 255, 0.25); ng = Mix(g, l * 255, 0.25); nb = Mix(b, l * 270 > 255 ? 255 : l * 270, 0.3);
          }
        } else if (mode == "grass") {
          // Grama congelada. / Frozen grass.
          // Meio coberta de neve: tom médio e um pouco transparente.
          // Half covered in snow: mid tone and a bit transparent.
          double t = Clamp(l * 1.6);
          nr = Mix(118, 214, t); ng = Mix(150, 232, t); nb = Mix(160, 240, t);
          px[i + 3] = (byte)(a * 0.7);
        } else if (mode == "stone") {
          // Em blocos do tamanho do pixel da arte. / In blocks the size of the art's pixel.
          int bx = Math.Min(w - 1, x / blk * blk + blk / 2), by = y / blk * blk;
          int top = DepthFromTop(src, stride, bx, by, cap);
          double cool = 0.35;
          nr = Mix(r, l * 230, cool); ng = Mix(g, l * 240, cool); nb = Mix(b, Math.Min(255, l * 265), cool);
          int edge = cap - (int)(new Random(bx * 7919 + 13).NextDouble() * cap * 0.45);
          if (top < edge) {
            bool low = top >= edge - blk;
            nr = low ? 205 : 238; ng = low ? 218 : 244; nb = low ? 236 : 252;
          }
        }

        px[i] = (byte)Math.Max(0, Math.Min(255, nb));
        px[i + 1] = (byte)Math.Max(0, Math.Min(255, ng));
        px[i + 2] = (byte)Math.Max(0, Math.Min(255, nr));
      }
    }

    Marshal.Copy(px, 0, data.Scan0, px.Length);
    bmp.UnlockBits(data);

    if (output.EndsWith(".jpg")) {
      var codec = Array.Find(ImageCodecInfo.GetImageEncoders(), c => c.MimeType == "image/jpeg");
      var ps = new EncoderParameters(1);
      ps.Param[0] = new EncoderParameter(System.Drawing.Imaging.Encoder.Quality, 88L);
      using (var rgb = new Bitmap(w, h, PixelFormat.Format24bppRgb)) {
        using (var gr = Graphics.FromImage(rgb)) gr.DrawImage(bmp, 0, 0, w, h);
        rgb.Save(output, codec, ps);
      }
    } else {
      bmp.Save(output, ImageFormat.Png);
    }
    bmp.Dispose();
  }
}
'@

$root = Join-Path $PSScriptRoot '..\..\public\assets\map'
$forest = Join-Path $root 'forest'
$snow = Join-Path $root 'snow'
New-Item -ItemType Directory -Force $snow | Out-Null
New-Item -ItemType Directory -Force (Join-Path $snow 'interactive') | Out-Null

# origem, destino, modo, altura da neve no topo, contraste, pixel da arte
# source, target, mode, snow height on top, contrast, art pixel size
$jobs = @(
  @('forest1.jpg', 'snow1.jpg', 'ground', 0, 1.0, 1),
  @('forest2.jpg', 'snow2.jpg', 'ground', 0, 0.8, 1),
  @('forest_rock.jpg', 'snow_rock.jpg', 'ground', 0, 0.6, 1),
  @('tree.png', 'snowtree.png', 'tree', 6, 0, 1),
  @('tree2.png', 'snowtree2.png', 'tree', 6, 0, 1),
  @('forestgrass1.png', 'snowgrass1.png', 'grass', 0, 0, 1),
  @('forestgrass2.png', 'snowgrass2.png', 'grass', 0, 0, 1),
  @('forestrock1.png', 'snowrock1.png', 'stone', 70, 0, 10),
  @('foreststone1.png', 'snowstone1.png', 'stone', 5, 0, 1),
  @('foreststone2.png', 'snowstone2.png', 'stone', 5, 0, 1),
  @('interactive\house.png', 'interactive\house.png', 'stone', 9, 0, 1)
)

foreach ($job in $jobs) {
  $in = Join-Path $forest $job[0]
  $out = Join-Path $snow $job[1]
  [Snow]::Convert((Resolve-Path $in).Path, [System.IO.Path]::GetFullPath($out), $job[2], $job[3], $job[4], $job[5])
  Write-Output "ok $($job[1])"
}
