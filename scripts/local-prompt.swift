// Development only. Drafts arrive on stdin, never as process arguments.
import Foundation
import FoundationModels

@Generable
struct TaskItem {
    @Guide(description: "The specific part of the user's project this request concerns. Short English label.")
    var subject: String
    @Guide(description: "One direct imperative sentence in English for the assistant, giving the desired change, location, constraints, numbers and original uncertainty. Never invent a value. No commentary.")
    var request: String
    @Guide(description: "One relevant concrete detail that will help accomplish this task. Do not answer it. Do not repeat the request.")
    var detail: String
}
@Generable
struct Rewrite {
    @Guide(description: "One item per independent goal in the original order. Only the goals actually requested.")
    var tasks: [TaskItem]
}
do {
    let input = try JSONDecoder().decode([String:String].self, from: FileHandle.standardInput.readDataToEndOfFile())
    let session = LanguageModelSession(instructions: "Rewrite informal text as clear instructions to another assistant. Translate the request into English. Preserve any requested output language, names, numbers and constraints. Never solve the task. Do not assume any framework. Keep suspected problems conditional.")
    let reply = try await session.respond(to: input["draft"]!, generating: Rewrite.self, options: GenerationOptions(temperature: 0.1, maximumResponseTokens: 1300))
    print(reply.content.generatedContent.jsonString)
} catch {
    exit(1)
}
