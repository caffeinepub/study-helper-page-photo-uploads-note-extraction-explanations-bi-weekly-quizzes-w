import Map "mo:core/Map";
import Array "mo:core/Array";
import Runtime "mo:core/Runtime";
import Order "mo:core/Order";
import Principal "mo:core/Principal";
import Iter "mo:core/Iter";
import Time "mo:core/Time";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import MixinStorage "blob-storage/Mixin";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import BlobStorage "blob-storage/Storage";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  // User Profile Type
  public type UserProfile = {
    name : Text;
  };

  // Data Types
  public type PageMetadata = {
    id : Nat;
    author : Principal;
    title : Text;
    subject : Text;
    createdAt : Time.Time;
    image : BlobStorage.ExternalBlob;
  };

  public type TextExtraction = {
    id : Nat;
    pageId : Nat;
    author : Principal;
    title : Text;
    extractedText : Text;
    keyPassages : Text;
    createdAt : Time.Time;
  };

  public type KeyPoint = {
    id : Nat;
    textId : Nat;
    author : Principal;
    text : Text;
    explanation : Text;
    createdAt : Time.Time;
  };

  public type QuizResult = {
    id : Nat;
    author : Principal;
    score : Nat;
    totalQuestions : Nat;
    correctAnswers : Nat;
    createdAt : Time.Time;
  };

  // Counters for unique IDs
  var nextPageId = 1;
  var nextTextId = 1;
  var nextKeyPointId = 1;
  var nextQuizResultId = 1;

  let userProfiles = Map.empty<Principal, UserProfile>();
  let pageMetadataStore = Map.empty<Nat, PageMetadata>();
  let textExtractionStore = Map.empty<Nat, TextExtraction>();
  let keyPointStore = Map.empty<Nat, KeyPoint>();
  let quizResultStore = Map.empty<Nat, QuizResult>();
  let userPointsStore = Map.empty<Principal, Nat>();

  // User Profile Functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Helper for filtering an array by author
  func filterByAuthor<T>(array : [T], author : Principal, authorField : T -> Principal) : [T] {
    array.filter(
      func(item) {
        authorField(item) == author;
      }
    );
  };

  module PageMetadata {
    public func compare(p1 : PageMetadata, p2 : PageMetadata) : Order.Order {
      Nat.compare(p1.id, p2.id);
    };
  };

  // Function to get sorted pages by author and subject
  public query ({ caller }) func getPagesByAuthorAndSubject(author : Principal, subject : Text) : async [PageMetadata] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view pages");
    };

    let pages = pageMetadataStore.values().toArray();
    let filteredPages = pages.filter(
      func(page) {
        page.author == author and page.subject == subject
      }
    );

    filteredPages.sort();
  };

  // Page Upload & Retrieval
  public shared ({ caller }) func uploadPageMetadata(title : Text, subject : Text, image : BlobStorage.ExternalBlob) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can upload pages");
    };

    let id = nextPageId;
    nextPageId += 1;

    let metadata : PageMetadata = {
      id;
      author = caller;
      title;
      subject;
      createdAt = Time.now();
      image;
    };

    pageMetadataStore.add(id, metadata);
    id;
  };

  public query ({ caller }) func getUserPages(author : Principal) : async [(Nat, PageMetadata)] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view pages");
    };

    // Users can only view their own pages, admins can view any user's pages
    if (caller != author and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own pages");
    };

    let filteredPages = pageMetadataStore.toArray().filter(
      func((_, meta)) {
        meta.author == author;
      }
    );
    filteredPages;
  };

  // Text Extraction & Key Points
  public shared ({ caller }) func addTextExtraction(pageId : Nat, title : Text, extractedText : Text, keyPassages : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add text extractions");
    };

    // Verify the page belongs to the caller
    switch (pageMetadataStore.get(pageId)) {
      case (?page) {
        if (page.author != caller) {
          Runtime.trap("Unauthorized: Can only add text extraction to your own pages");
        };
      };
      case (null) {
        Runtime.trap("Page not found");
      };
    };

    let id = nextTextId;
    nextTextId += 1;

    let textExtraction : TextExtraction = {
      id;
      pageId;
      author = caller;
      title;
      extractedText;
      keyPassages;
      createdAt = Time.now();
    };

    textExtractionStore.add(id, textExtraction);
    id;
  };

  public shared ({ caller }) func addKeyPoint(textId : Nat, text : Text, explanation : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add key points");
    };

    // Verify the text extraction belongs to the caller
    switch (textExtractionStore.get(textId)) {
      case (?textExtraction) {
        if (textExtraction.author != caller) {
          Runtime.trap("Unauthorized: Can only add key points to your own text extractions");
        };
      };
      case (null) {
        Runtime.trap("Text extraction not found");
      };
    };

    let id = nextKeyPointId;
    nextKeyPointId += 1;

    let keyPoint : KeyPoint = {
      id;
      textId;
      author = caller;
      text;
      explanation;
      createdAt = Time.now();
    };

    keyPointStore.add(id, keyPoint);
    id;
  };

  public query ({ caller }) func getUserKeyPoints(author : Principal) : async [(Nat, KeyPoint)] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view key points");
    };

    // Users can only view their own key points, admins can view any user's key points
    if (caller != author and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own key points");
    };

    keyPointStore.toArray().filter(
      func((_, kp)) {
        kp.author == author;
      }
    );
  };

  // Quiz Scheduling & Results
  public query ({ caller }) func isQuizAvailable(lastQuizTime : Time.Time) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can check quiz availability");
    };

    let quizInterval = 14 * 24 * 60 * 60 * 1_000_000_000; // 14 days in nanoseconds
    let now = Time.now();
    (now - lastQuizTime) > quizInterval;
  };

  public shared ({ caller }) func saveQuizResult(score : Nat, totalQuestions : Nat, correctAnswers : Nat) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save quiz results");
    };

    let id = nextQuizResultId;
    nextQuizResultId += 1;

    let quizResult : QuizResult = {
      id;
      author = caller;
      score;
      totalQuestions;
      correctAnswers;
      createdAt = Time.now();
    };

    let userPoints = switch (userPointsStore.get(caller)) {
      case (?points) { points + score };
      case (null) { score };
    };
    userPointsStore.add(caller, userPoints);
    quizResultStore.add(id, quizResult);
    id;
  };

  public query ({ caller }) func getUserQuizzes(author : Principal) : async [(Nat, QuizResult)] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view quiz results");
    };

    // Users can only view their own quizzes, admins can view any user's quizzes
    if (caller != author and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own quiz results");
    };

    quizResultStore.toArray().filter(
      func((_, q)) {
        q.author == author;
      }
    );
  };

  // Points Analytics
  public query ({ caller }) func getUserPoints(user : Principal) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view points");
    };

    // Users can only view their own points, admins can view any user's points
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own points");
    };

    switch (userPointsStore.get(user)) {
      case (?points) { points };
      case (null) { 0 };
    };
  };

  // Function to delete an uploaded page (soft and hard delete)
  public shared ({ caller }) func deletePage(pageId : Nat) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete pages");
    };

    // Verify the page belongs to the caller
    switch (pageMetadataStore.get(pageId)) {
      case (?page) {
        if (page.author != caller) {
          Runtime.trap("Unauthorized: Can only delete your own pages");
        };
      };
      case (null) {
        Runtime.trap("Page not found");
      };
    };

    // Remove associated Text Extractions and Key Points
    let associatedTexts = textExtractionStore.filter(
      func(_, text) { text.pageId == pageId }
    );
    for ((id, _) in associatedTexts.entries()) {
      // Remove associated Key Points
      let associatedKeyPoints = keyPointStore.filter(
        func(_, keyPoint) { keyPoint.textId == id }
      );
      for ((kpId, _) in associatedKeyPoints.entries()) {
        keyPointStore.remove(kpId);
      };
      textExtractionStore.remove(id);
    };

    // Remove the page itself
    pageMetadataStore.remove(pageId);

    true;
  };
};
