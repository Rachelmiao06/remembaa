// Reads text and barcodes in image files with Apple's Vision framework, on this Mac. No network.
// Vision is Apple's public text recogniser. Whether Live Text on an iPhone uses the same models is not documented:
// its results here are a stand-in for "copy text from the photo", not a measurement of an iPhone.
//   clang -fobjc-arc -framework Foundation -framework Vision -framework AppKit ocr.m -o .cache/ocr && .cache/ocr a.jpg b.jpg
// One JSON line per file: {"file", "lines": [{"t": text, "b": [x, y, w, h]}] with 0..1 from the bottom left, "codes": [digits]}
#import <AppKit/AppKit.h>
#import <Vision/Vision.h>

int main(int argc, const char *argv[]) {
  @autoreleasepool {
    for (int i = 1; i < argc; i++) {
      NSString *path = @(argv[i]);
      NSMutableArray *lines = [NSMutableArray array], *codes = [NSMutableArray array];
      NSURL *url = [NSURL fileURLWithPath:path];
      VNRecognizeTextRequest *text = [VNRecognizeTextRequest new];
      text.recognitionLevel = VNRequestTextRecognitionLevelAccurate;
      text.recognitionLanguages = @[ @"en-US", @"zh-Hans" ];
      text.usesLanguageCorrection = YES;
      text.automaticallyDetectsLanguage = YES;
      VNDetectBarcodesRequest *bars = [VNDetectBarcodesRequest new];
      NSError *error = nil;
      BOOL ok = [[[VNImageRequestHandler alloc] initWithURL:url options:@{}] performRequests:@[ text, bars ] error:&error];
      for (VNRecognizedTextObservation *o in text.results) {
        VNRecognizedText *best = [o topCandidates:1].firstObject;
        CGRect b = o.boundingBox;
        if (best) [lines addObject:@{ @"t": best.string, @"b": @[ @(b.origin.x), @(b.origin.y), @(b.size.width), @(b.size.height) ] }];
      }
      for (VNBarcodeObservation *o in bars.results) if (o.payloadStringValue) [codes addObject:o.payloadStringValue];
      NSMutableDictionary *out = [@{ @"file": path, @"lines": lines, @"codes": codes } mutableCopy];
      if (!ok) out[@"error"] = error.localizedDescription ?: @"failed";
      NSData *json = [NSJSONSerialization dataWithJSONObject:out options:0 error:nil];
      printf("%s\n", [[[NSString alloc] initWithData:json encoding:NSUTF8StringEncoding] UTF8String]);
    }
  }
}
