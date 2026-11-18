from django.test import SimpleTestCase, override_settings

from learning.question_service import get_provider_for_exam
from learning.services.providers.aloc import AlocQuestionProvider
from learning.services.providers.sdash import (
    SdashQuestionProvider,
    parse_sdash_years,
    questions_from_payload,
)


class SdashPayloadTests(SimpleTestCase):
    def test_one_question_object_becomes_practice_fields(self):
        generic = questions_from_payload(
            {
                "status": 200,
                "data": {
                    "id": 4821,
                    "question": "Which of the following is the chemical formula for table salt?",
                    "section": "Use the options below.",
                    "option": {"a": "NaCl", "b": "KCl", "c": "CaCO3", "d": "NaOH"},
                    "answer": "a",
                    "solution": "NaCl is sodium chloride.",
                    "image": None,
                    "examyear": "2023",
                },
            }
        )
        self.assertEqual(len(generic), 1)
        row = generic[0]
        self.assertEqual(row["id"], "4821")
        self.assertIn("Use the options below.", row["question"])
        self.assertEqual(row["correct"], "A")
        self.assertEqual(row["explanation"], "NaCl is sodium chloride.")
        self.assertEqual(row["year"], "2023")
        self.assertEqual([opt["id"] for opt in row["options"]], ["A", "B", "C", "D"])

    def test_a_list_of_questions_is_kept(self):
        generic = questions_from_payload(
            {"data": [{"id": 1, "question": "One", "option": {"a": "x"}, "answer": "a"}]}
        )
        self.assertEqual(generic[0]["id"], "1")

    def test_years_are_integers_newest_first(self):
        self.assertEqual(parse_sdash_years({"data": [2020, "2024", "nope", 2011]}), [2024, 2020, 2011])


class ProviderChoiceTests(SimpleTestCase):
    @override_settings(LEARNING_QUESTION_PROVIDER="auto", SDASH_ACCESS_TOKEN="")
    def test_without_a_token_practice_stays_on_aloc(self):
        self.assertIsInstance(get_provider_for_exam("WAEC"), AlocQuestionProvider)

    @override_settings(LEARNING_QUESTION_PROVIDER="auto", SDASH_ACCESS_TOKEN="token")
    def test_a_token_switches_practice_to_sdash(self):
        self.assertIsInstance(get_provider_for_exam("JAMB"), SdashQuestionProvider)

    @override_settings(LEARNING_QUESTION_PROVIDER="aloc", SDASH_ACCESS_TOKEN="token")
    def test_aloc_can_be_forced(self):
        self.assertIsInstance(get_provider_for_exam("WAEC"), AlocQuestionProvider)
